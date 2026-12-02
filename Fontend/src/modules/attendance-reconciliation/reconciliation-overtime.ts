import { exactPeriodId } from '@/modules/attendance-periods/period.service';
import type { AttendanceCheckDetail } from './phase-one.service';
import type { OvertimeDraftInput, OvertimeSource } from './reconciliation-overtime.service';

const overtimeErrors: Record<string, string> = {
  AUTH_NOT_AUTHORIZED:
    'API tạo nháp tăng ca thường chỉ cho Staff hoặc HOD tự đăng ký tăng ca cho chính mình.',
  AUTH_FORBIDDEN: 'Bạn không có quyền lưu bản nháp tăng ca cho nhân viên này.',
  OVERTIME_FORBIDDEN: 'Bạn không có quyền lưu bản nháp tăng ca cho nhân viên này.',
  ATTENDANCE_NOT_FOUND: 'Không tìm thấy nguồn chấm công cho nhân viên và ngày đã chọn.',
  PERIOD_LOCKED: 'Kỳ chấm công hoặc bản ghi ngày đã khóa.',
  SHIFT_MISMATCH: 'Chưa có phân ca hợp lệ cho bản ghi này. Hãy kiểm tra lại phân ca trước khi lưu.',
  RECONCILIATION_NOT_COMPLETED: 'Kết quả đối soát cho bản ghi này chưa hoàn tất.',
  ATTENDANCE_INCOMPLETE: 'Nguồn chấm công thiếu giờ vào hoặc giờ ra hợp lệ.',
  INVALID_TIME_RANGE: 'Khoảng thời gian tăng ca không hợp lệ cho ngày công này.',
  OVERTIME_SHIFT_OVERLAP: 'Khoảng tăng ca trùng với thời gian phân ca.',
  OVERTIME_OVERLAP: 'Khoảng thời gian này trùng với một bản ghi tăng ca đã có.',
  OVERTIME_EMPLOYEE_INACTIVE: 'Nhân viên không ở trạng thái làm việc hợp lệ.',
  OVERTIME_REQUEST_KEY_CONFLICT: 'Mã yêu cầu đã được dùng với dữ liệu khác.',
  OVERTIME_SCHEMA_REQUIRED: 'Backend chưa có cấu hình lưu và kiểm toán bản nháp tăng ca.',
};

export function overtimeErrorMessage(error: unknown): string | undefined {
  if (typeof error === 'string') return overtimeErrors[error];
  if (!error || typeof error !== 'object') return;
  const value = error as {
    message?: string;
    graphQLErrors?: { extensions?: { code?: string }; message?: string }[];
  };
  for (const item of value.graphQLErrors ?? []) {
    const message =
      overtimeErrors[item.extensions?.code ?? ''] ?? overtimeErrors[item.message ?? ''];
    if (message) return message;
  }
  return overtimeErrors[value.message ?? ''];
}

export function checkOvertimeSource(
  source: OvertimeSource,
  row: Pick<AttendanceCheckDetail, 'bangChamCongNgayId' | 'maNhanVien' | 'ngayChamCong'>,
  periodId: string,
) {
  if (
    (row.bangChamCongNgayId != null &&
      exactPeriodId(source.chamCongNgayId) !== exactPeriodId(row.bangChamCongNgayId)) ||
    exactPeriodId(source.kyChamCongId) !== exactPeriodId(periodId) ||
    source.maNhanVien?.trim() !== row.maNhanVien?.trim() ||
    source.ngayChamCong?.slice(0, 10) !== row.ngayChamCong?.slice(0, 10)
  ) {
    throw new Error('Nguồn tăng ca không khớp với dòng chấm công đã chọn.');
  }
}

export function overtimeDraftBlock(source: OvertimeSource) {
  if (
    ['PERIOD_LOCKED', 'SHIFT_MISMATCH', 'RECONCILIATION_NOT_COMPLETED'].includes(source.maKetQua)
  ) {
    return overtimeErrors[source.maKetQua]!;
  }
  if (source.phanCongCaId == null) return overtimeErrors.SHIFT_MISMATCH;
  try {
    exactPeriodId(source.phanCongCaId);
  } catch {
    return 'ID phân ca không hợp lệ hoặc vượt giới hạn an toàn.';
  }
  return '';
}

function localDateTime(value?: string | null): string {
  if (!value || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?$/.test(value)) return '';
  const normalized = value.length === 16 ? value + ':00' : value;
  const instant = Date.parse(normalized + 'Z');
  return Number.isFinite(instant) && new Date(instant).toISOString().slice(0, 19) === normalized
    ? normalized
    : '';
}

export function overtimeMinutes(start: string, end: string): number | undefined {
  const from = localDateTime(start);
  const to = localDateTime(end);
  if (from && to && to > from) return (Date.parse(to + 'Z') - Date.parse(from + 'Z')) / 60000;
}

export function suggestedOvertimeRange(source: OvertimeSource) {
  const start = localDateTime(source.thoiGianBatDauCa);
  const end = localDateTime(source.thoiGianKetThucCa);
  const checkIn = localDateTime(source.gioVaoThucTe);
  const checkOut = localDateTime(source.gioRaThucTe);
  if (start && end && end > start && checkIn && checkOut) {
    if (
      checkIn >= start &&
      checkIn <= end &&
      overtimeMinutes(end, checkOut) === source.soPhutTangCa
    )
      return { start: end, end: checkOut };
    if (
      checkOut >= start &&
      checkOut <= end &&
      overtimeMinutes(checkIn, start) === source.soPhutTangCa
    )
      return { start: checkIn, end: start };
  }
  return { start: '', end: '' };
}

export function buildOvertimeDraft(
  source: OvertimeSource,
  start: string,
  end: string,
  reason: string,
): Omit<OvertimeDraftInput, 'requestKey'> {
  const blocked = overtimeDraftBlock(source);
  if (blocked) throw new Error(blocked);
  const day = source.ngayChamCong.slice(0, 10);
  const from = localDateTime(start);
  const to = localDateTime(end);
  if (!from || !to) throw new Error('Nhập đầy đủ giờ bắt đầu và giờ kết thúc.');
  const trimmedReason = reason.trim();
  if (trimmedReason.length > 2000) throw new Error('Lý do tăng ca tối đa 2.000 ký tự.');
  return {
    kyChamCongId: exactPeriodId(source.kyChamCongId),
    phanCongCaId: exactPeriodId(source.phanCongCaId!),
    ngayLamViec: day,
    maNhanVien: source.maNhanVien.trim(),
    tuNgay: from,
    denNgay: to,
    lyDoTangCa: trimmedReason || null,
  };
}
