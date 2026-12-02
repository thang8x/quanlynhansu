export interface Filter {
  thang: number;
  nam: number;
  maBoPhan: string | null;
  maNhanVien: string | null;
}
export interface Employee {
  maNhanVien: string;
  ho?: string | null;
  tenDem?: string | null;
  ten?: string | null;
  hoTen?: string | null;
  maBoPhan?: string | null;
  tenBoPhan?: string | null;
}
export interface MonthRow extends Employee {
  [key: string]: string | number | boolean | null | undefined;
  thang: number;
  nam: number;
  tuNgay?: string | null;
  denNgay?: string | null;
  trangThai?: string | null;
  ngayChot?: string | null;
}
export interface DayRow extends Employee {
  thang: number;
  nam: number;
  tuNgay?: string | null;
  denNgay?: string | null;
  trangThai?: string | null;
  ngayChot?: string | null;
  maCa?: string | null;
  kyHieuCa?: string | null;
  ngayChamCong: string;
  gioVao?: string | null;
  gioRa?: string | null;
  soPhutLamViec?: number | null;
  soGioLamViec?: number | null;
  maLoaiNghiPhep?: string | null;
  laNgayLe?: boolean | null;
  hienThiCa?: string | null;
  trangThaiCong?: string | null;
  ngayNghiPhep?: number | null;
  ngayNghiHuongLuong?: number | null;
  nghiLe?: number | null;
  ngayNghiKhongHuongLuong?: number | null;
  otNgayLe?: number | null;
  otNgayThuong?: number | null;
}

export type Calculation = 'batch' | 'month' | 'day';
export interface CalculationContext {
  filter: Filter;
  day?: DayRow;
  periodId?: string | number;
}
export interface PreparedCalculation {
  kind: Calculation;
  context: CalculationContext;
  periodId: string;
  date?: string;
  scope: string[];
}
