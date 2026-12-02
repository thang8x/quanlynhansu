import { gql } from '@apollo/client/core';
import { apolloClient } from '@/services/graphql/apollo';
import { ApiError } from '@/services/api/apiErrorHandler';
import { privateApi } from '@/services/api/privateApi';
import { tokenService } from '@/services/auth/token.service';
import { getPeriod, listPeriods, exactPeriodId } from '@/modules/attendance-periods/period.service';
import { usePermissionStore } from '@/stores/permission.store';
import { runAttendanceCalculation } from '@/services/modules/attendance-calculation.service';
import { dateKey, displayDate, indexAttendance } from './monthly.utils';
import type {
  Calculation,
  CalculationContext,
  DayRow,
  Filter,
  MonthRow,
  PreparedCalculation,
} from './monthly.types';
interface Envelope<T> {
  isResults: boolean;
  message?: string | null;
  data: T | null;
}
function unwrap<T>(result?: Envelope<T> | null): T {
  if (result?.isResults !== true || result.data == null)
    throw new Error(result?.message || 'Không nhận được dữ liệu chấm công hợp lệ.');
  return result.data;
}
const employeeFields = 'maNhanVien ho tenDem ten maBoPhan tenBoPhan';
const periodFields = 'thang nam tuNgay denNgay trangThai ngayChot';
const monthFields =
  employeeFields +
  ' ' +
  periodFields +
  ' id kyChamCongId email soDienThoai ngaySinh gioiTinh maChucVu tenChucVu ngayKhoa nguoiKhoa nguoiChot' +
  ' soNgayCongChuan soNgayCongThucTe soNgayDiMuon soNgayVeSom soPhutDiMuon soPhutVeSom' +
  ' soPhutQuaDem soNgayNghi soPhutTangCa soNgayTangCa soNgayNghiHuongLuong' +
  ' soNgayNghiKhongHuongLuong soNgayNghiChinhSach soNgayNghiBu tongSoNgayHuongLuong';
const dayFields =
  employeeFields +
  ' ' +
  periodFields +
  ' maCa kyHieuCa ngayChamCong gioVao gioRa soPhutLamViec soGioLamViec maLoaiNghiPhep laNgayLe hienThiCa trangThaiCong ngayNghiPhep ngayNghiHuongLuong nghiLe ngayNghiKhongHuongLuong otNgayLe otNgayThuong';
export function validateFilter(filter: Filter) {
  if (
    !Number.isInteger(filter.thang) ||
    filter.thang < 1 ||
    filter.thang > 12 ||
    !Number.isInteger(filter.nam) ||
    filter.nam < 100 ||
    filter.nam > 9998
  )
    throw new Error('Tháng hoặc năm không hợp lệ.');
}
export async function exportMonthlyAttendance(
  filter: Filter,
): Promise<{ blob: Blob; filename: string }> {
  validateFilter(filter);
  // REST uses the same backend origin as the configured GraphQL endpoint.
  const url = new URL(
    '/api/bang-cham-cong/export-excel',
    new URL(import.meta.env.VITE_API_URL || '/graphql', window.location.origin),
  );
  url.searchParams.set('thang', String(filter.thang));
  url.searchParams.set('nam', String(filter.nam));
  if (filter.maNhanVien) url.searchParams.set('manhanvien', filter.maNhanVien);
  if (filter.maBoPhan) url.searchParams.set('mabophan', filter.maBoPhan);
  const fallback = `BangChamCong_${filter.nam}_${String(filter.thang).padStart(2, '0')}.xlsx`;
  return privateApi(async () => {
    const response = await fetch(url, {
      method: 'GET',
      credentials: 'include',
      headers: {
        Authorization: `Bearer ${tokenService.get()}`,
        Accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      },
    });
    if (response.status === 401) throw new ApiError(401);
    const contentType = response.headers.get('content-type') || '';
    if (!response.ok || contentType.toLowerCase().includes('json')) {
      const payload = await response.json().catch(() => null);
      throw new Error(
        payload?.message ||
          payload?.detail ||
          payload?.title ||
          `Không thể xuất Excel (HTTP ${response.status}).`,
      );
    }
    const blob = await response.blob();
    if (!blob.size) throw new Error('Máy chủ trả về tệp Excel trống.');
    const disposition = response.headers.get('content-disposition') || '';
    const encoded = /filename\*\s*=\s*UTF-8''([^;]+)/i.exec(disposition)?.[1];
    const plain = /filename\s*=\s*(?:"([^"]+)"|([^;]+))/i.exec(disposition);
    let filename = plain?.[1] || plain?.[2]?.trim() || fallback;
    if (encoded) {
      try {
        filename = decodeURIComponent(encoded.trim());
      } catch {
        // Keep the plain filename or fallback if the encoded header is malformed.
      }
    }
    filename = filename.replace(/[/\\]/g, '_');
    return { blob, filename };
  });
}
function args(filter: Filter) {
  validateFilter(filter);
  return (
    'thang:' +
    filter.thang +
    ',nam:' +
    filter.nam +
    ',maBoPhan:' +
    JSON.stringify(filter.maBoPhan || null)
  );
}
// Validated numeric and JSON-escaped string literals avoid guessing custom GraphQL scalar names.
export async function getMonthlyAttendance(
  filter: Filter,
  periodId?: string | number,
): Promise<MonthRow[]> {
  const { data } = await apolloClient.query<Record<string, Envelope<MonthRow[]>>>({
    query: gql(
      'query BangCongThang { bangCongThang(' +
        args(filter) +
        ',kyChamCongId:' +
        (periodId === undefined ? 'null' : exactPeriodId(periodId)) +
        ',maNhanVien:' +
        JSON.stringify(filter.maNhanVien) +
        '){isResults message data{' +
        monthFields +
        '}}}',
    ),
    fetchPolicy: 'no-cache',
    errorPolicy: 'none',
  });
  const rows = unwrap(data?.bangCongThang);
  if (!Array.isArray(rows)) throw new Error('Báo cáo tháng không đúng định dạng.');
  return rows.filter(Boolean);
}
export async function getDailyAttendance(filter: Filter): Promise<DayRow[]> {
  const { data } = await apolloClient.query<Record<string, Envelope<DayRow[]>>>({
    query: gql(
      'query BangTongHopNgay { bangTongHopNgay(' +
        args(filter) +
        ',maNhanVien:' +
        JSON.stringify(filter.maNhanVien) +
        '){isResults message data{' +
        dayFields +
        '}}}',
    ),
    fetchPolicy: 'no-cache',
    errorPolicy: 'none',
  });
  const rows = unwrap(data?.bangTongHopNgay);
  if (!Array.isArray(rows)) throw new Error('Công ngày không đúng định dạng.');
  const clean = rows.filter(Boolean);
  indexAttendance(clean, filter.maNhanVien);
  return clean;
}

async function getOpenPeriod(filter: Filter, selectedPeriodId?: string | number) {
  let period;
  if (selectedPeriodId === undefined) {
    const periods = await listPeriods({ nam: filter.nam, thang: filter.thang, trangThai: null });
    if (periods.length !== 1)
      throw new Error('Cần xác định chính xác một kỳ chấm công cho tháng đã chọn.');
    [period] = periods;
  } else {
    period = await getPeriod(selectedPeriodId);
    if (
      exactPeriodId(period.id) !== exactPeriodId(selectedPeriodId) ||
      period.nam !== filter.nam ||
      period.thang !== filter.thang
    )
      throw new Error('Kỳ chấm công không khớp với tháng đã chọn.');
  }
  if (period.ngayChot != null) throw new Error('Kỳ đã chốt công, không thể tính lại.');
  if (period.trangThai !== 'O') throw new Error('Chỉ tính công khi kỳ đang mở.');
  return period;
}

export async function prepareCalculation(
  kind: Calculation,
  context: CalculationContext,
): Promise<PreparedCalculation> {
  if (!usePermissionStore().can('attendance', 'update'))
    throw new Error('Bạn không có quyền tính công.');
  const filter = { ...context.filter };
  validateFilter(filter);
  if (
    (kind === 'batch' && (filter.maNhanVien || filter.maBoPhan)) ||
    (kind === 'month' && filter.maBoPhan && !filter.maNhanVien)
  )
    throw new Error(
      'Chấm công toàn kỳ áp dụng cho tất cả nhân viên và bộ phận. Hãy bỏ bộ lọc trước khi chạy.',
    );

  const period = await getOpenPeriod(filter, context.periodId);
  const day = kind === 'day' && context.day ? dateKey(context.day.ngayChamCong) : undefined;
  if (kind === 'day' && (!day || day < dateKey(period.tuNgay) || day > dateKey(period.denNgay)))
    throw new Error('Ngày được chọn nằm ngoài kỳ công.');

  return {
    kind,
    context: { filter, periodId: context.periodId },
    periodId: exactPeriodId(period.id),
    date: day,
    scope: [
      'Kỳ: ' + (period.maKy || filter.thang + '/' + filter.nam),
      day ? 'Ngày: ' + displayDate(day) : 'Phạm vi: toàn kỳ đã chọn',
      'Nhân viên: ' + (kind === 'month' && filter.maNhanVien ? filter.maNhanVien : 'tất cả'),
      ...(kind === 'month' && !filter.maNhanVien ? ['Bộ phận: tất cả'] : []),
    ],
  };
}

export async function executeCalculation(plan: PreparedCalculation) {
  if (!usePermissionStore().can('attendance', 'update'))
    throw new Error('Bạn không có quyền tính công.');
  const period = await getOpenPeriod(plan.context.filter, plan.context.periodId);
  if (exactPeriodId(period.id) !== plan.periodId) throw new Error('Kỳ công đã thay đổi.');
  if (plan.kind === 'day') {
    const day = plan.date;
    if (!day || day < dateKey(period.tuNgay) || day > dateKey(period.denNgay))
      throw new Error('Ngày được chọn nằm ngoài kỳ công.');
    return runAttendanceCalculation(plan.periodId, { kind: 'day', date: day });
  }
  if (plan.kind === 'month')
    return runAttendanceCalculation(plan.periodId, {
      kind: 'month',
      year: plan.context.filter.nam,
      month: plan.context.filter.thang,
      employeeCode: plan.context.filter.maNhanVien,
    });
  return runAttendanceCalculation(plan.periodId, { kind: 'batch' });
}
