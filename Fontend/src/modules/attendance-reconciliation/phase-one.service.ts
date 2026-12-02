import { gql } from '@apollo/client/core';
import { apolloClient } from '@/services/graphql/apollo';
import { exactPeriodId } from '@/modules/attendance-periods/period.service';
import { listDailyAttendanceDetails, type AttendanceDayDetail } from '@/modules/daily-attendance/daily-attendance.service';

export interface AttendanceCheckDetail {
  bangChamCongNgayId: string | number | null;
  boSungCa: number | boolean | null;
  boSungCong: number | boolean | null;
  boSungNghiPhepRefId: string | number | null;
  boSungTangCa: number | boolean | null;
  coBiTruLuong: boolean | null;
  congDat: number | boolean | null;
  gioiTinh: string | null;
  hoTen: string;
  kiemTraKyCongDetailId: string | number;
  kiemTraKyCongId: string | number;
  maBoPhan: string | null;
  maCa: string | null;
  loaiHinhLamViec?: string | null;
  maCanhBao: string | null;
  maLoi: string | null;
  maNhanVien: string;
  ngayChamCong: string | null;
  noiDungQuyTac?: string | null;
  chanChotCong?: boolean | null;
  ngayKiemTra: string | null;
  ngaySinh: string | null;
  soPhutTre: number | null;
  soPhutVeSom: number | null;
  tangCaRefId: string | number | null;
  tenBoPhan: string | null;
}

export interface AttendanceCheckSummary {
  chayKiemTraLanThu: number | null;
  createdAt: string | null;
  createdBy: string | null;
  kiemTraKyCongId: string | number;
  kyChamCongId: string | number;
  ngayChotKyChamCong: string | null;
  ngayKiemTra: string | null;
  ngayKiemTraGanNhat: string | null;
  kiemTraLanThu?: number | null;
  ngayKiemTraMotNhat?: string | null;
  soCongDat?: number | null;
  soCongKhongDat?: number | null;
  sanSangChotCong: boolean;
  nguonKetQua: 'CU' | 'MOI';
  soCongCanBoSung: number | null;
  soCongCanBoSungTangCa: number | null;
  soCongCanLogPhep: number | null;
  tongCongDat: number | null;
  tongCongKhongDat: number | null;
  tongSoCongHanhChinh: number | null;
  tongSoCongXoayCa: number | null;
  tongSoNhanVien: number | null;
  updatedAt: string | null;
  updatedBy: string | null;
}

export interface AttendanceCheckPage {
  pageIndex: number;
  pageSize: number;
  totalPages: number;
  totalRecords: number;
  items: AttendanceCheckDetail[];
}

export interface AttendanceCheckResult {
  chiTiet: AttendanceCheckPage;
  tongHop: AttendanceCheckSummary | null;
}

export type { AttendanceDayDetail } from '@/modules/daily-attendance/daily-attendance.service';

const DETAIL_FIELDS = `
  bangChamCongNgayId boSungCa boSungCong boSungNghiPhepRefId boSungTangCa
  coBiTruLuong congDat gioiTinh hoTen kiemTraKyCongDetailId kiemTraKyCongId
  maBoPhan maCa maCanhBao maLoi maNhanVien ngayChamCong ngayKiemTra ngaySinh
  soPhutTre soPhutVeSom tangCaRefId tenBoPhan noiDungQuyTac chanChotCong loaiHinhLamViec
`;

const SUMMARY_FIELDS = `
  chayKiemTraLanThu createdAt createdBy kiemTraKyCongId kyChamCongId
  ngayChotKyChamCong ngayKiemTra ngayKiemTraGanNhat sanSangChotCong
  tongCongDat tongCongKhongDat tongSoCongHanhChinh tongSoCongXoayCa
  tongSoNhanVien updatedAt updatedBy nguonKetQua soCongCanBoSung soCongCanBoSungTangCa soCongCanLogPhep
  kiemTraLanThu ngayKiemTraMotNhat soCongDat soCongKhongDat
`;

const RECONCILIATION_POSITIONS = gql`
  query ReconciliationEmployeePositions {
    danhSachNhanVien(keyword: null) {
      isResults
      message
      data {
        maNhanVien
        maChucVu
        tenChucVu
      }
    }
  }
`;

export async function getReconciliationPositions(signal?: AbortSignal) {
  const { data } = await apolloClient.query<{
    danhSachNhanVien: {
      isResults: boolean;
      message?: string | null;
      data: ({
        maNhanVien: string;
        maChucVu: string | null;
        tenChucVu: string | null;
      } | null)[] | null;
    };
  }>({
    query: RECONCILIATION_POSITIONS,
    context: { fetchOptions: { signal } },
    fetchPolicy: 'no-cache',
    errorPolicy: 'none',
  });
  const result = data?.danhSachNhanVien;
  if (!result?.isResults || !Array.isArray(result.data))
    throw new Error(result?.message || 'Không thể tải chức vụ nhân viên.');
  const positions = new Map<string, string>();
  for (const employee of result.data) {
    if (!employee) continue;
    const position = employee.tenChucVu?.trim() || employee.maChucVu?.trim();
    if (employee.maNhanVien && position) positions.set(employee.maNhanVien, position);
  }
  return positions;
}

const PAGE_SIZE = 200;

async function getPage(periodId: string, pageIndex: number, signal?: AbortSignal) {
  const query = gql`
    query AttendanceCheckResult($pageIndex: Int, $pageSize: Int) {
      ketQuaKiemTraCong(
        kyChamCongId: ${exactPeriodId(periodId)}
        input: { pageIndex: $pageIndex, pageSize: $pageSize }
      ) {
        isResults
        message
        data {
          chiTiet {
            pageIndex pageSize totalPages totalRecords
            items { ${DETAIL_FIELDS} }
          }
          tongHop { ${SUMMARY_FIELDS} }
        }
      }
    }
  `;
  const { data } = await apolloClient.query<{
    ketQuaKiemTraCong: {
      isResults: boolean;
      message?: string;
      data: AttendanceCheckResult | null;
    };
  }>({
    query,
    variables: { pageIndex, pageSize: PAGE_SIZE },
    fetchPolicy: 'no-cache',
    errorPolicy: 'none',
    context: { fetchOptions: { signal }, queryDeduplication: false },
  });
  const result = data?.ketQuaKiemTraCong;
  if (!result?.isResults || !result.data)
    throw new Error(result?.message || 'Không thể tải kết quả kiểm tra công.');
  return result.data;
}

export async function getAttendanceCheckResult(periodId: string, signal?: AbortSignal) {
  const first = await getPage(periodId, 1, signal);
  const pages = Math.max(1, Number(first.chiTiet?.totalPages) || 1);
  const items = [...(first.chiTiet?.items ?? [])];
  for (let pageIndex = 2; pageIndex <= pages; pageIndex += 1) {
    if (signal?.aborted) throw new DOMException('Request aborted', 'AbortError');
    const page = await getPage(periodId, pageIndex, signal);
    // Dừng khi kỳ vừa được kiểm tra lại để tránh ghép dữ liệu của hai lần chạy.
    if (page.tongHop?.kiemTraKyCongId !== first.tongHop?.kiemTraKyCongId ||
        page.tongHop?.chayKiemTraLanThu !== first.tongHop?.chayKiemTraLanThu)
      throw new Error('Kết quả kiểm tra vừa thay đổi. Vui lòng tải lại.');
    items.push(...(page.chiTiet?.items ?? []));
  }
  return {
    ...first,
    chiTiet: { ...first.chiTiet, items, totalRecords: Number(first.chiTiet?.totalRecords) || items.length },
  };
}

export async function getAttendanceDayDetails(
  periodId: string,
  row: Pick<AttendanceCheckDetail, 'maNhanVien' | 'ngayChamCong'>,
  signal?: AbortSignal,
): Promise<AttendanceDayDetail[]> {
  if (!row.ngayChamCong) return [];
  const filter = { periodId, employee: row.maNhanVien, date: row.ngayChamCong?.slice(0, 10) ?? '', department: '' };
  const items: AttendanceDayDetail[] = [];
  let totalPages = 1;
  for (let pageIndex = 1; pageIndex <= totalPages; pageIndex += 1) {
    const page = await listDailyAttendanceDetails(filter, pageIndex, PAGE_SIZE, signal);
    items.push(...page.items);
    totalPages = page.totalPages;
  }
  return items;
}

export interface AttendanceCloseCheck {
  kyChamCongId: string | number;
  trangThaiKy: string | null;
  sanSangChotCong: boolean;
  lyDo: string;
  maLyDo: string | null;
  danhSachMaChan: string | null;
  soDongBiChan: number;
  soPhanCaThieuCong: number;
}

export async function getAttendanceCloseCheck(periodId: string, signal?: AbortSignal) {
  const { data } = await apolloClient.query<{
    kiemTraChotCong: { isResults: boolean; message?: string; data: AttendanceCloseCheck | null };
  }>({
    query: gql`
      query AttendanceCloseCheck {
        kiemTraChotCong(kyChamCongId: ${exactPeriodId(periodId)}) {
          isResults
          message
          data { kyChamCongId trangThaiKy sanSangChotCong lyDo maLyDo danhSachMaChan soDongBiChan soPhanCaThieuCong }
        }
      }
    `,
    fetchPolicy: 'no-cache',
    errorPolicy: 'none',
    context: { fetchOptions: { signal }, queryDeduplication: false },
  });
  const result = data?.kiemTraChotCong;
  if (!result?.isResults || !result.data)
    throw new Error(result?.message || 'Không thể kiểm tra điều kiện chốt công.');
  return result.data;
}

export async function runNewAttendanceCheck(periodId: string | number) {
  const { data } = await apolloClient.mutate<{
    kiemTraCongTheoKy: { isResults: boolean; message?: string };
  }>({
    mutation: gql`
      mutation RunNewAttendanceCheck {
        kiemTraCongTheoKy(
          kyChamCongId: ${exactPeriodId(periodId)}
          maTinhTrangNghiPhepDuyet: "A"
          trangThaiKyBiChan: null
          choPhepDuLieuCu: false
        ) {
          isResults
          message
        }
      }
    `,
    errorPolicy: 'none',
  });
  const result = data?.kiemTraCongTheoKy;
  if (!result?.isResults) throw new Error(result?.message || 'Không thể kiểm tra công theo kỳ.');
  return result.message;
}

export async function checkAttendanceByPeriod(periodId: string) {
  const { data } = await apolloClient.mutate<{
    kiemTraCongTheoKy: {
      isResults: boolean;
      message?: string;
      data: { msg?: string | null; result: number } | null;
    };
  }>({
    mutation: gql`
      mutation CheckAttendanceByPeriod {
        kiemTraCongTheoKy(kyChamCongId: ${exactPeriodId(periodId)}, choPhepDuLieuCu: true) {
          isResults
          message
          data { msg result }
        }
      }
    `,
    errorPolicy: 'none',
  });
  const result = data?.kiemTraCongTheoKy;
  if (!result?.isResults || !result.data)
    throw new Error(result?.message || 'Không thể kiểm tra công theo kỳ.');
  if (result.data.result !== 1)
    throw new Error(result.data.msg || 'Kiểm tra công chưa hoàn tất.');
  return result.data;
}
