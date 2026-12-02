export interface AllowanceCatalogItem {
  maPhuCap: string;
  tenPhuCap: string;
  loaiTinh: number;
  donViThoiGian: number;
}
export interface DepartmentAllowanceItem {
  batBuoc: boolean;
  ghiChu?: string | null;
  id: string;
  isActive: boolean;
  loaiApDung: number | null;
  maBoPhan?: string | null;
  maChucVu?: string | null;
  maPhuCap: string;
  mucTinh?: number | null;
  ngayHetHieuLuc?: string | null;
  ngayHieuLuc?: string | null;
  soTien?: number | null;
  tenPhuCap?: string | null;
  tyLe?: number | null;
}
export interface ContractAllowanceInput {
  maPhuCap: string;
  tenPhuCap?: string;
  soTien: number;
  tyLe?: number;
  mucTinh?: number;
  ghiChu?: string;
}
export interface ContractAllowanceDto extends ContractAllowanceInput {
  maHopDong?: string;
  tenPhuCap?: string;
  isActive?: boolean;
}
export interface CreateContractInput {
  maNhanVien: string;
  soHopDongLaoDong: string;
  maLoaiHopDong: string;
  maChucVu?: string;
  ngayKyHopDong: string;
  ngayBatDau: string;
  ngayKetThuc?: string | null;
  luongCoBan: number;
  mucDongBHXH?: number;
  luongPhuCap?: number;
  tongThuNhap: number;
  luongThuViec: number;
  trangThaiHopDong: string;
  ghiChu?: string;
  phuCaps?: ContractAllowanceInput[];
}
export interface UpdateContractInput {
  id: string;
  soHopDongLaoDong: string;
  maLoaiHopDong: string;
  maChucVu?: string;
  ngayKyHopDong: string;
  ngayBatDau: string;
  ngayKetThuc?: string | null;
  luongCoBan: number;
  mucDongBHXH?: number;
  luongPhuCap?: number;
  tongThuNhap: number;
  luongThuViec: number;
  ghiChu?: string;
  phuCaps?: ContractAllowanceInput[];
}
export interface ContractDto extends CreateContractInput {
  soNgayConLai?: number | null;
  maBoPhan?: string | null;
  tenBoPhan?: string | null;
  id: string;
  tenNhanVien?: string;
  tenLoaiHopDong?: string;
  tenChucVu?: string;
  tenTrangThaiHopDong?: string;
  ngayDuyetHopDong?: string;
  nguoiKyDuyet?: string;
  phuCaps?: ContractAllowanceDto[];
}
export interface EmployeeContract extends Omit<ContractDto, 'ngayKetThuc'> {
  maBoPhan?: string | null;
  tenBoPhan?: string | null;
  ngayKetThuc: string | null;
}
export interface ContractEmployeeRow {
  maNhanVien: string;
  tenNhanVien: string;
  maBoPhan?: string | null;
  tenBoPhan?: string | null;
  maChucVu?: string | null;
  tenChucVu?: string | null;
  soLuongHopDong: number;
  soHopDongHieuLuc: number;
  coNhieuHopDongHieuLuc: boolean;
  hopDongHienTaiId?: string | null;
  soHopDongHienTai?: string | null;
  tenLoaiHopDongHienTai?: string | null;
  ngayBatDau?: string | null;
  ngayKetThuc?: string | null;
  trangThaiHopDong?: string | null;
}
export interface ContractStatistics {
  tongNhanVien: number;
  tongHopDong: number;
  dangHieuLuc: number;
  sapHetHan: number;
  ngayThongKe: string;
}
export interface ContractDistribution {
  ma: string;
  ten: string;
  soLuong: number;
  dangHieuLuc: number;
  choKy: number;
}
export interface ContractDashboardStatistics extends ContractStatistics {
  choKy: number;
  nhanVienNhieuHopDongHieuLuc: number;
  theoLoaiHopDong: ContractDistribution[];
  theoBoPhan: ContractDistribution[];
}
export interface ContractDashboardFilter {
  maLoaiHopDong?: string;
  maBoPhan?: string;
  trangThaiHopDong?: string;
  chiSapHetHan?: boolean;
}
export interface ContractListInput {
  chiSapHetHan?: boolean;
  maBoPhan?: string;
  ngayBatDauTu?: string;
  ngayBatDauDen?: string;
  ngayKetThucTu?: string;
  ngayKetThucDen?: string;
  keyword?: string;
  maNhanVien?: string;
  maLoaiHopDong?: string;
  maChucVu?: string;
  trangThaiHopDong?: string;
  tuNgay?: string;
  denNgay?: string;
  pageIndex: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
}
export interface PageResult<T> {
  pageIndex: number;
  pageSize: number;
  totalRecords: number;
  totalPages: number;
  items: T[];
}
export interface ExpiringContract {
  id: string;
  maNhanVien: string;
  tenNhanVien?: string;
  soHopDongLaoDong: string;
  maLoaiHopDong: string;
  ngayBatDau: string;
  ngayKetThuc: string;
  soNgayConLai: number;
  trangThaiHopDong: string;
}
export interface ContractMutationResult<T> {
  success: boolean;
  message: string;
  data?: T | null;
}
