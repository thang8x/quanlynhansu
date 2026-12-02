export interface DecisionSalaryInput {
  thanhPhanLuongId: string;
  giaTriCu: number;
  cachTinhCu: string;
  donViGiaTriCu: string;
  mucTinhHangMucCuId?: string | null;
  giaTriMoi: number;
  cachTinhMoi: string;
  donViGiaTriMoi: string;
  mucTinhHangMucMoiId?: string | null;
  phuongThuc?: string | null;
  tyLeDieuChinh?: number | null;
  nguonGiaTri?: string | null;
  lyDoDieuChinh?: string | null;
  ngayBatDau: string;
  ngayKetThuc?: string | null;
}
export interface DecisionSalaryDto extends DecisionSalaryInput {
  tinhDongBHXH?: boolean;
  id: string;
  maThanhPhanLuong?: string;
  tenThanhPhanLuong?: string;
}
export interface DecisionAppointmentInput {
  maBoPhanMoi?: string | null;
  maChucVuMoi?: string | null;
  loaiBienDong: string;
  ngayHieuLuc: string;
  lyDo?: string | null;
}
export interface DecisionAppointmentDto extends DecisionAppointmentInput {
  id: string;
  maBoPhanCu?: string;
  maChucVuCu?: string;
  tenBoPhanCu?: string;
  tenBoPhanMoi?: string;
  tenChucVuCu?: string;
  tenChucVuMoi?: string;
}
export interface DecisionApiEmployee {
  id: string;
  maNhanVien: string;
  hoTen: string;
  maBoPhan?: string;
  tenBoPhan?: string;
  maChucVu?: string;
  tenChucVu?: string;
  nguonDoiTuong: string;
  trangThai: string;
  lyDoNgoaiLe?: string;
  boNhiems: DecisionAppointmentDto[];
  luongs: DecisionSalaryDto[];
}
export interface DecisionApiDto {
  id: string;
  soQuyetDinh?: string;
  loaiQuyetDinh: string;
  tenLoaiQuyetDinh?: string;
  phamViApDung: string;
  cachXacDinhDoiTuong: string;
  ngayQuyetDinh: string;
  ngayHieuLuc: string;
  tieuDe: string;
  lyDo?: string;
  ghiChu?: string;
  trangThai: string;
  daChotDanhSach: boolean;
  nguoiDeXuat: string;
  ngayDeXuat: string;
  nguoiBanHanh?: string;
  ngayBanHanh?: string;
  createdBy: string;
  createdAt: string;
  updatedBy?: string;
  updatedAt?: string;
  rowVersion: string;
  soNhanVien: number;
  boPhans?: { maBoPhan?: string; tenBoPhan?: string }[];
  nhanViens?: DecisionApiEmployee[];
}
export interface DecisionSalaryComponent {
  id: string;
  maThanhPhan: string;
  tenThanhPhan: string;
  tinhDongBHXH: boolean;
}
