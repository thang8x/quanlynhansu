import { gql } from '@apollo/client/core';
import { exactPeriodId } from '@/modules/attendance-periods/period.service';
import { apolloClient } from '@/services/graphql/apollo';

export interface AttendanceDayDetail {
  id: string | number;
  kyChamCongId: string | number;
  bangPhanCaId: string | number | null;
  ngayChamCong: string | null;
  maNhanVien: string | null;
  maBoPhan: string | null;
  maChucVu: string | null;
  maCa: string | null;
  loaiCa: string | null;
  gioBatDauCa: string | null;
  gioKetThucCa: string | null;
  ngayGioVaoThucTe: string | null;
  ngayGioRaThucTe: string | null;
  quaDem: boolean | null;
  soLanQuet: number | null;
  soPhutTieuChuan: number | null;
  soPhutLamViec: number | null;
  soPhutVaoTre: number | null;
  soPhutVeSom: number | null;
  soPhutTangCa: number | null;
  soPhutQuaDem: number | null;
  nghiPhepHuongLuong: number;
  nghiPhepKhongLuong: number;
  nghiPhepBu: number;
  ngayLe: boolean;
  ngayCuoiTuan: number | null;
  locked: boolean;
  trangThaiCong: string;
  chinhSuaCongLan: number | null;
  ngayCapNhatLaiCong: string | null;
  createdAt: string | null;
  createdBy: string | null;
  updatedAt: string | null;
  updatedBy: string | null;
}

const DAY_FIELDS = gql`
  fragment DailyAttendanceFields on BangChamCongNgayDto {
    id
    kyChamCongId
    bangPhanCaId
    ngayChamCong
    maNhanVien
    maBoPhan
    maChucVu
    maCa
    loaiCa
    gioBatDauCa
    gioKetThucCa
    ngayGioVaoThucTe
    ngayGioRaThucTe
    quaDem
    soLanQuet
    soPhutTieuChuan
    soPhutLamViec
    soPhutVaoTre
    soPhutVeSom
    soPhutTangCa
    soPhutQuaDem
    nghiPhepHuongLuong
    nghiPhepKhongLuong
    nghiPhepBu
    ngayLe
    ngayCuoiTuan
    locked
    trangThaiCong
    chinhSuaCongLan
    ngayCapNhatLaiCong
    createdAt
    createdBy
    updatedAt
    updatedBy
  }
`;

export interface DailyAttendanceFilter {
  periodId: string;
  fromDate: string;
  toDate: string;
  status: string;
  department: string;
}

export interface AttendanceDayRow {
  id: string | number;
  kyChamCongId: string | number;
  ngayChamCong: string | null;
  maNhanVien: string | null;
  ho: string | null;
  tenDem: string | null;
  ten: string | null;
  maBoPhan: string | null;
  tenBoPhan: string | null;
  maChucVu: string | null;
  tenChucVu: string | null;
  bangPhanCaId: string | number | null;
  toanCa: boolean | null;
  maLoaiNghiPhep: string | null;
  maCa: string | null;
  tenCa: string | null;
  kyHieuCa: string | null;
  loaiHinhLamViec: string | number | null;
  chinhSuaCongLan?: number | null;
  denNgay?: string | null;
  email?: string | null;
  gioiTinh?: string | boolean | null;
  nam?: number | null;
  ngayCapNhatLaiCong?: string | null;
  ngayCuoiTuan?: number | boolean | null;
  ngayLe?: boolean | null;
  ngaySinh?: string | null;
  nghiPhepBu?: number | null;
  nghiPhepHuongLuong?: number | null;
  nghiPhepKhongLuong?: number | null;
  soPhutQuaDem?: number | null;
  soPhutTieuChuan?: number | null;
  thang?: number | null;
  tinhCaDem?: boolean | null;
  trangThai?: string | null;
  tuNgay?: string | null;
  gioBatDau: string | null;
  gioKetThuc: string | null;
  ngayGioVaoThucTe: string | null;
  ngayGioRaThucTe: string | null;
  soLanQuet: number | null;
  soPhutLamViec: number | null;
  soPhutVaoTre: number | null;
  soPhutVeSom: number | null;
  trangThaiCong: string | null;
  locked: boolean | null;
}

export interface DailyAttendancePage {
  pageIndex: number;
  pageSize: number;
  totalPages: number;
  totalRecords: number;
  items: AttendanceDayRow[];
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

export async function listDailyAttendance(
  filter: DailyAttendanceFilter,
  pageIndex: number,
  pageSize: number,
  signal?: AbortSignal,
): Promise<DailyAttendancePage> {
  const id = filter.periodId ? exactPeriodId(filter.periodId) : null;
  const input = {
    kyChamCongId: id === null ? null : Number(id),
    maBoPhan: filter.department.trim() || null,
    tuNgay: filter.fromDate || null,
    denNgay: filter.toDate || null,
    trangThaiCong: filter.status.trim() || null,
    pageIndex,
    pageSize,
  };
  if (
    !Number.isSafeInteger(pageIndex) ||
    pageIndex < 1 ||
    !Number.isSafeInteger(pageSize) ||
    pageSize < 1
  )
    throw new Error('Thông tin phân trang không hợp lệ.');

  // Use an exact integer literal only when JSON numbers cannot carry the Long ID exactly.
  const useLiteral = id !== null && !Number.isSafeInteger(input.kyChamCongId);
  const inputArg = useLiteral
    ? '{' +
      Object.entries(input)
        .map(([key, value]) => key + ':' + (key === 'kyChamCongId' ? id : JSON.stringify(value)))
        .join(',') +
      '}'
    : '$input';
  const query = gql`
    query DanhSachChamCongNgay ${useLiteral ? '' : '($input: ChamCongNgayFilterInput!)'} {
      danhSachChamCongNgay(input: ${inputArg}) {
        isResults message
        data {
          pageIndex pageSize totalRecords totalPages
          items {
            id kyChamCongId ngayChamCong maNhanVien ho tenDem ten maBoPhan tenBoPhan
            maChucVu tenChucVu bangPhanCaId toanCa maLoaiNghiPhep maCa tenCa kyHieuCa loaiHinhLamViec gioBatDau gioKetThuc
            ngayGioVaoThucTe ngayGioRaThucTe soLanQuet soPhutLamViec soPhutVaoTre
            soPhutVeSom trangThaiCong locked chinhSuaCongLan denNgay email gioiTinh nam
            ngayCapNhatLaiCong ngayCuoiTuan ngayLe ngaySinh nghiPhepBu nghiPhepHuongLuong
            nghiPhepKhongLuong soPhutQuaDem soPhutTieuChuan thang tinhCaDem trangThai tuNgay
          }
        }
      }
    }
  `;
  const { data } = await apolloClient.query<{ danhSachChamCongNgay: Result<DailyAttendancePage> }>({
    query,
    variables: useLiteral ? undefined : { input },
    fetchPolicy: 'no-cache',
    errorPolicy: 'none',
    context: { fetchOptions: { signal }, queryDeduplication: false },
  });
  return unwrap(data?.danhSachChamCongNgay, 'Không thể tải bảng chấm công ngày.');
}

export async function listAttendanceHolidays(year: number, signal: AbortSignal) {
  const { data } = await apolloClient.query<{
    danhSachNgayLe: Result<{ tenNgayLe: string; tuNgay: string; denNgay: string }[]>;
  }>({
    query: gql`
      query AttendanceHolidays($nam: Short!) {
        danhSachNgayLe(nam: $nam, trangThai: true) {
          isResults
          message
          data {
            tenNgayLe
            tuNgay
            denNgay
          }
        }
      }
    `,
    variables: { nam: year },
    fetchPolicy: 'no-cache',
    context: { fetchOptions: { signal }, queryDeduplication: false },
  });
  return unwrap(data?.danhSachNgayLe, 'Không thể tải lịch nghỉ lễ.');
}

export async function updateAttendanceLogs(id: string | number, start: string, end: string) {
  const { data } = await apolloClient.mutate<{
    updateBangChamCongNgay: Result<{ id: string | number }>;
  }>({
    mutation: gql`
      mutation UpdateAttendanceLogs($input: BangChamCongNgayUpdateInput!) {
        updateBangChamCongNgay(id: ${exactPeriodId(id)}, input: $input) {
          isResults message data { id }
        }
      }
    `,
    variables: { input: { ngayGioVaoThucTe: start, ngayGioRaThucTe: end } },
  });
  return unwrap(data?.updateBangChamCongNgay, 'Không thể điều chỉnh công.');
}

// The legacy reconciliation drawer still requires employee-scoped detail fields.
export async function listDailyAttendanceDetails(
  filter: { periodId: string; date: string; employee: string; department: string },
  pageIndex: number,
  pageSize: number,
  signal?: AbortSignal,
): Promise<Omit<DailyAttendancePage, 'items'> & { items: AttendanceDayDetail[] }> {
  type DetailPage = Omit<DailyAttendancePage, 'items'> & { items: AttendanceDayDetail[] };
  const kyChamCongId = filter.periodId ? exactPeriodId(filter.periodId) : 'null';
  const query = gql`
    query DailyAttendanceDetailPage(
      $ngayChamCong: LocalDate, $maNhanVien: String, $maBoPhan: String,
      $pageIndex: Int!, $pageSize: Int!
    ) {
      danhSachBangChamCongNgay(input: {
        kyChamCongId: ${kyChamCongId}, ngayChamCong: $ngayChamCong, maNhanVien: $maNhanVien,
        maBoPhan: $maBoPhan, pageIndex: $pageIndex, pageSize: $pageSize
      }) {
        isResults message
        data { pageIndex pageSize totalPages totalRecords items { ...DailyAttendanceFields } }
      }
    }
    ${DAY_FIELDS}
  `;
  const { data } = await apolloClient.query<{ danhSachBangChamCongNgay: Result<DetailPage> }>({
    query,
    variables: {
      ngayChamCong: filter.date || null,
      maNhanVien: filter.employee.trim() || null,
      maBoPhan: filter.department.trim() || null,
      pageIndex,
      pageSize,
    },
    fetchPolicy: 'no-cache',
    errorPolicy: 'none',
    context: { fetchOptions: { signal }, queryDeduplication: false },
  });
  return unwrap(data?.danhSachBangChamCongNgay, 'Không thể tải chi tiết bảng chấm công ngày.');
}

export async function getDailyAttendanceDetail(id: string | number, signal?: AbortSignal) {
  const query = gql`
    query DailyAttendanceDetail {
      chiTietBangChamCongNgay(id: ${exactPeriodId(id)}) {
        isResults message data { ...DailyAttendanceFields }
      }
    }
    ${DAY_FIELDS}
  `;
  const { data } = await apolloClient.query<{
    chiTietBangChamCongNgay: Result<AttendanceDayDetail>;
  }>({
    query,
    fetchPolicy: 'no-cache',
    errorPolicy: 'none',
    context: { fetchOptions: { signal }, queryDeduplication: false },
  });
  return unwrap(data?.chiTietBangChamCongNgay, 'Không thể tải chi tiết bảng chấm công ngày.');
}
