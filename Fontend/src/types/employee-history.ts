export interface EmployeeHistoryRow {
  [key: string]: string | number | boolean | null | undefined;
}

export interface EmployeeExperience extends EmployeeHistoryRow {
  id?: string | number;
  maNhanVien?: string;
  boPhan: string | null;
  chucVu: string | null;
  loaiHinhLamViec: string | null;
  tenCongTy: string | null;
  thangNamBatDau: string | null;
  thangNamKetThuc: string | null;
  tinhThanhPho: string | null;
}

export interface EmployeeRelation extends EmployeeHistoryRow {
  id?: string | number;
  maNhanVien?: string;
  daMat: boolean | null;
  hoTen: string | null;
  loaiQuanHe: string | null;
  nguoiPhuThuoc: boolean | null;
  sinhNam: number | null;
  tuoi?: number | null;
}

export interface EmployeeTraining extends EmployeeHistoryRow {
  id?: string | number;
  maNhanVien?: string;
  chungChi: string | null;
  mucDaoTao: string | null;
  noiDungDaoTao: string | null;
  truongDaoTao: string | null;
  thangNamHoanThanh: string | null;
}

export interface EmployeeHistory {
  kinhNghiem: EmployeeExperience[];
  quanHe: EmployeeRelation[];
  quaTrinhDaoTao: EmployeeTraining[];
}

export const emptyEmployeeHistory = (): EmployeeHistory => ({
  kinhNghiem: [],
  quanHe: [],
  quaTrinhDaoTao: [],
});

const text = (value: string | null) => value?.trim() || null;

// Month controls keep YYYY-MM. Also accept API dates without shifting timezones.
export function employeeMonth(value: string | null): string | null {
  if (!value) return null;
  const raw = value.trim();
  if (!raw) return null;
  if (!/^\d{2}\/\d{4}$/.test(raw) && !/^\d{4}-\d{2}(?:-\d{2}(?:T.*)?)?$/.test(raw))
    throw new Error('Tháng năm không hợp lệ.');
  const month = /^\d{2}\/\d{4}$/.test(raw) ? `${raw.slice(3)}-${raw.slice(0, 2)}` : raw.slice(0, 7);
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month) || Number(month.slice(0, 4)) < 1)
    throw new Error('Tháng năm không hợp lệ.');
  return month;
}

export function mapEmployeeHistoryToInput(history: EmployeeHistory) {
  return {
    kinhNghiem: history.kinhNghiem.map((row) => {
      const start = employeeMonth(row.thangNamBatDau);
      const end = employeeMonth(row.thangNamKetThuc);
      if (start && end && end < start)
        throw new Error('Tháng kết thúc không được trước tháng bắt đầu.');
      if (!['1', '2', '3'].includes(String(row.loaiHinhLamViec)))
        throw new Error('Loại hình làm việc không hợp lệ.');
      return {
        boPhan: text(row.boPhan),
        chucVu: text(row.chucVu),
        loaiHinhLamViec: String(row.loaiHinhLamViec),
        tenCongTy: text(row.tenCongTy),
        thangNamBatDau: start,
        thangNamKetThuc: end,
        tinhThanhPho: text(row.tinhThanhPho),
      };
    }),
    quanHe: history.quanHe.map((row) => {
      if (!row.loaiQuanHe || !['M', 'B', 'C', 'O'].includes(row.loaiQuanHe))
        throw new Error('Loại quan hệ không hợp lệ.');
      if (!text(row.hoTen)) throw new Error('Vui lòng nhập họ tên người thân.');
      if (typeof row.daMat !== 'boolean' || typeof row.nguoiPhuThuoc !== 'boolean')
        throw new Error('Vui lòng chọn thông tin đã mất và người phụ thuộc.');
      if (
        row.sinhNam != null &&
        (!Number.isInteger(Number(row.sinhNam)) ||
          Number(row.sinhNam) < 1 ||
          Number(row.sinhNam) > new Date().getFullYear())
      )
        throw new Error('Năm sinh không hợp lệ.');
      return {
        daMat: row.daMat,
        hoTen: text(row.hoTen),
        loaiQuanHe: text(row.loaiQuanHe),
        nguoiPhuThuoc: row.nguoiPhuThuoc,
        sinhNam: row.sinhNam == null ? null : Number(row.sinhNam),
      };
    }),
    quaTrinhDaoTao: history.quaTrinhDaoTao.map((row) => {
      if (!row.mucDaoTao || !['C', 'N', 'L'].includes(row.mucDaoTao))
        throw new Error('Loại đào tạo không hợp lệ.');
      return {
        chungChi: text(row.chungChi),
        mucDaoTao: text(row.mucDaoTao),
        noiDungDaoTao: text(row.noiDungDaoTao),
        truongDaoTao: text(row.truongDaoTao),
        thangNamHoanThanh: employeeMonth(row.thangNamHoanThanh),
      };
    }),
  };
}
