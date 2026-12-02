import { gql } from '@apollo/client/core';
import { exactPeriodId } from '@/modules/attendance-periods/period.service';
import { apolloClient } from '@/services/graphql/apollo';
import type { AttendanceCheckDetail } from './phase-one.service';

export interface OvertimeSource {
  chamCongNgayId: string | number;
  kyChamCongId: string | number;
  phanCongCaId: string | number | null;
  maNhanVien: string;
  ngayChamCong: string;
  maCa: string | null;
  maKetQua: string;
  soPhutTangCa: number;
  soPhutTangCaDuyet: number;
  soLuotQuet: number;
  trangThaiChamCong: string;
  thoiGianBatDauCa: string | null;
  thoiGianKetThucCa: string | null;
  gioVaoThucTe: string | null;
  gioRaThucTe: string | null;
}

export interface OvertimeDraftInput {
  kyChamCongId: string | number;
  phanCongCaId: string | number;
  ngayLamViec: string;
  maNhanVien: string;
  tuNgay: string;
  denNgay: string;
  lyDoTangCa: string | null;
  requestKey: string;
}

interface OvertimeDraft {
  id: string | number;
  trangThai: string;
}

interface Result<T> {
  isResults: boolean;
  message?: string | null;
  data: T | null;
}

function unwrap<T>(result: Result<T> | null | undefined, fallback: string): T {
  if (!result?.isResults || result.data == null) throw new Error(result?.message || fallback);
  return result.data;
}

export async function getOvertimeSource(
  row: Pick<AttendanceCheckDetail, 'bangChamCongNgayId' | 'maNhanVien' | 'ngayChamCong'>,
  periodId: string,
  signal?: AbortSignal,
) {
  const day = row.ngayChamCong?.slice(0, 10);
  if (!day || !row.maNhanVien?.trim()) throw new Error('Thiếu nhân viên hoặc ngày chấm công.');
  const id = row.bangChamCongNgayId == null ? 'null' : exactPeriodId(row.bangChamCongNgayId);
  const query = gql`
    query ReconciliationOvertimeSource($maNhanVien: String!, $ngayChamCong: LocalDate!) {
      nguonBoSungTangCa(input: {
        chamCongNgayId: ${id}, kyChamCongId: ${exactPeriodId(periodId)},
        maNhanVien: $maNhanVien, ngayChamCong: $ngayChamCong
      }) {
        isResults
        message
        data {
          chamCongNgayId gioRaThucTe gioVaoThucTe kyChamCongId maCa maKetQua maNhanVien
          ngayChamCong phanCongCaId soLuotQuet soPhutTangCa soPhutTangCaDuyet
          thoiGianBatDauCa thoiGianKetThucCa trangThaiChamCong
        }
      }
    }
  `;
  const { data } = await apolloClient.query<{ nguonBoSungTangCa: Result<OvertimeSource> }>({
    query,
    variables: { maNhanVien: row.maNhanVien.trim(), ngayChamCong: day },
    fetchPolicy: 'no-cache',
    errorPolicy: 'none',
    context: { fetchOptions: { signal }, queryDeduplication: false },
  });
  return unwrap(data?.nguonBoSungTangCa, 'Không thể tải nguồn tăng ca.');
}

export async function saveOvertimeDraft(input: OvertimeDraftInput) {
  const { kyChamCongId, phanCongCaId, ...variables } = input;
  const mutation = gql`
    mutation ReconciliationOvertimeDraft(
      $ngayLamViec: LocalDate!, $maNhanVien: String!, $tuNgay: LocalDateTime!,
      $denNgay: LocalDateTime!, $lyDoTangCa: String, $requestKey: UUID!
    ) {
      taoNhapTangCaThongThuong(input: {
        kyChamCongId: ${exactPeriodId(kyChamCongId)}, phanCongCaId: ${exactPeriodId(phanCongCaId)},
        ngayLamViec: $ngayLamViec, maNhanVien: $maNhanVien, tuNgay: $tuNgay,
        denNgay: $denNgay, lyDoTangCa: $lyDoTangCa, requestKey: $requestKey
      }) {
        isResults
        message
        data {
          caLamViecChinh chamCongNgayId denNgay id kyChamCongId loaiTangCa lyDoTangCa maNhanVien
          ngayDangKyTangCa ngayDuyet ngayLe phanCongCaId quaDem requestedByHod soPhutDuyet
          soPhutThucTe trangThai truongBoPhan tuNgay tyLeLuong version
        }
      }
    }
  `;
  const { data } = await apolloClient.mutate<{ taoNhapTangCaThongThuong: Result<OvertimeDraft> }>({
    mutation,
    variables,
    fetchPolicy: 'no-cache',
    errorPolicy: 'none',
  });
  return unwrap(data?.taoNhapTangCaThongThuong, 'Không thể lưu bản nháp tăng ca.');
}
