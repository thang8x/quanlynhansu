import type { EmployeeHistory } from '@/types/employee-history';

export interface EmployeeHistoryField {
  key: string;
  label: string;
  kind?: 'text' | 'month' | 'year' | 'select' | 'boolean';
  required?: boolean;
  displayOnly?: boolean;
  options?: { value: string; label: string }[];
}

export const employeeHistoryTabs: Record<number, keyof EmployeeHistory> = {
  4: 'kinhNghiem',
  5: 'quanHe',
  6: 'quaTrinhDaoTao',
};

export const employeeHistorySections: Record<
  keyof EmployeeHistory,
  { title: string; fields: EmployeeHistoryField[] }
> = {
  kinhNghiem: {
    title: 'Kinh nghiệm làm việc',
    fields: [
      { key: 'tenCongTy', label: 'Tên công ty' },
      { key: 'boPhan', label: 'Bộ phận' },
      { key: 'chucVu', label: 'Chức vụ' },
      {
        key: 'loaiHinhLamViec',
        label: 'Loại hình làm việc',
        kind: 'select',
        required: true,
        options: [
          { value: '1', label: 'Chính quy' },
          { value: '2', label: 'Thời vụ' },
          { value: '3', label: 'Cộng tác viên' },
        ],
      },
      { key: 'tinhThanhPho', label: 'Tỉnh / Thành phố' },
      { key: 'thangNamBatDau', label: 'Tháng bắt đầu', kind: 'month' },
      { key: 'thangNamKetThuc', label: 'Tháng kết thúc', kind: 'month' },
    ],
  },
  quanHe: {
    title: 'Quan hệ gia đình',
    fields: [
      { key: 'hoTen', label: 'Họ tên', required: true },
      {
        key: 'loaiQuanHe',
        label: 'Quan hệ',
        kind: 'select',
        required: true,
        options: [
          { value: 'M', label: 'Mẹ' },
          { value: 'B', label: 'Ba' },
          { value: 'C', label: 'Con (cái)' },
          { value: 'O', label: 'Khác' },
        ],
      },
      { key: 'sinhNam', label: 'Năm sinh', kind: 'year' },
      { key: 'tuoi', label: 'Tuổi', displayOnly: true },
      { key: 'nguoiPhuThuoc', label: 'Người phụ thuộc', kind: 'boolean', required: true },
      { key: 'daMat', label: 'Đã mất', kind: 'boolean', required: true },
    ],
  },
  quaTrinhDaoTao: {
    title: 'Quá trình đào tạo',
    fields: [
      {
        key: 'mucDaoTao',
        label: 'Loại đào tạo',
        kind: 'select',
        required: true,
        options: [
          { value: 'C', label: 'Chính quy' },
          { value: 'N', label: 'Ngắn hạn' },
          { value: 'L', label: 'Dài hạn' },
        ],
      },
      { key: 'truongDaoTao', label: 'Trường đào tạo' },
      { key: 'noiDungDaoTao', label: 'Nội dung đào tạo' },
      { key: 'chungChi', label: 'Chứng chỉ' },
      { key: 'thangNamHoanThanh', label: 'Tháng hoàn thành', kind: 'month' },
    ],
  },
};
