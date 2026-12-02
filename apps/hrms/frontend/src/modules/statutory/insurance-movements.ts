export interface MovementTypeInput {
  tenLoaiBienDong: string;
  nhomBienDong: string;
  moTa: string | null;
  huongBienDong: number;
  thuTu: number;
  trangThai: boolean;
  yeuCauMucLuongCu: boolean;
  yeuCauMucLuongMoi: boolean;
  yeuCauNgayApDung: boolean;
  yeuCauPheDuyet: boolean;
  choPhepTuDong: boolean;
}

export interface MovementType extends MovementTypeInput {
  maLoaiBienDong: string;
}

export interface MovementInput {
  maNV: string;
  thangNam: string;
  loaiBienDong: string;
  maDonViBHXH: number | null;
  maLoaiBienDong: string | null;
  ngayApDung: string;
  tuThang: string;
  trangThai: string;
  maSoBHXH: string | null;
  denThang: string | null;
  ngayPhatSinh: string | null;
  ngayKeKhai: string | null;
  ghiChu: string | null;
  lyDoBienDong: string | null;
  maQuyetDinh: string | null;
  nguonPhatSinh: string | null;
  maThamChieuNguon: string | null;
  mucLuongDongCu: number | null;
  mucLuongDongMoi: number | null;
  luongChucDanh: number | null;
  phuCapTinhDong: number | null;
  khoanBoSungTinhDong: number | null;
}

export interface Movement extends MovementInput {
  maBienDong: number;
  hoTen: string | null;
  ngaySinh: string | null;
  email: string | null;
  soDienThoai: string | null;
  ngayTuyenDung: string | null;
  maBoPhan: string | null;
  tenBoPhan: string | null;
  maChucVu: string | null;
  tenChucVu: string | null;
}

export const movementTextFields = [
  { key: 'maSoBHXH', label: 'Mã số BHXH', max: 20, code: true },
  { key: 'maQuyetDinh', label: 'Mã quyết định', max: 50 },
  { key: 'nguonPhatSinh', label: 'Nguồn phát sinh', max: 30, code: true },
  { key: 'maThamChieuNguon', label: 'Mã tham chiếu nguồn', max: 100 },
  { key: 'lyDoBienDong', label: 'Lý do biến động', max: 500 },
  { key: 'ghiChu', label: 'Ghi chú', max: 255 },
] as const;

export const movementDates = [
  { key: 'tuThang', label: 'Từ tháng', required: true },
  { key: 'denThang', label: 'Đến tháng' },
  { key: 'ngayApDung', label: 'Ngày áp dụng', required: true },
  { key: 'ngayPhatSinh', label: 'Ngày phát sinh' },
  { key: 'ngayKeKhai', label: 'Ngày kê khai' },
] as const;

export const movementAmounts = [
  { key: 'mucLuongDongCu', label: 'Mức lương đóng cũ' },
  { key: 'mucLuongDongMoi', label: 'Mức lương đóng mới' },
  { key: 'luongChucDanh', label: 'Lương chức danh' },
  { key: 'phuCapTinhDong', label: 'Phụ cấp tính đóng' },
  { key: 'khoanBoSungTinhDong', label: 'Khoản bổ sung tính đóng' },
] as const;

export const movementTypeFlags = [
  { key: 'yeuCauMucLuongCu', label: 'Yêu cầu mức lương cũ' },
  { key: 'yeuCauMucLuongMoi', label: 'Yêu cầu mức lương mới' },
  { key: 'yeuCauNgayApDung', label: 'Yêu cầu ngày áp dụng' },
  { key: 'yeuCauPheDuyet', label: 'Yêu cầu phê duyệt' },
  { key: 'choPhepTuDong', label: 'Cho phép tự động' },
  { key: 'trangThai', label: 'Đang hoạt động' },
] as const;

export const movementDirections = [
  { value: 1, label: 'Tăng' },
  { value: 0, label: 'Không đổi' },
  { value: -1, label: 'Giảm' },
];
