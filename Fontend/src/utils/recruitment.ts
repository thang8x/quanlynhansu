import { validContractDate } from '@/utils/contract';
import type {
  RecruitmentInput,
  RecruitmentRecord,
  RecruitmentStatus,
  RecruitmentValidation,
} from '@/types/recruitment';

export const recruitmentStatusLabels: Record<RecruitmentStatus, string> = {
  '1': 'Tuyển dụng',
  '2': 'Tiếp nhận',
  '3': 'Không tuyển',
  '4': 'Không nhận việc',
  '5': 'Đã nhận việc',
  '6': 'Đã tạo hồ sơ nhân viên',
};

export const recruitmentStatusSeverity: Record<RecruitmentStatus, string> = {
  '1': 'info',
  '2': 'warning',
  '3': 'danger',
  '4': 'secondary',
  '5': 'success',
  '6': 'success',
};

export const genderLabels: Record<string, string> = { M: 'Nam', F: 'Nữ', O: 'Khác' };

export const recruitmentActions = [
  { value: '2' as RecruitmentStatus, label: 'Tiếp nhận', enabled: () => true },
  { value: '3' as RecruitmentStatus, label: 'Không tuyển', enabled: () => true },
  {
    value: '4' as RecruitmentStatus,
    label: 'Không nhận việc',
    enabled: (status: RecruitmentStatus) => status === '2',
  },
  {
    value: '5' as RecruitmentStatus,
    label: 'Đã nhận việc',
    enabled: (status: RecruitmentStatus) => status === '2',
  },
];

export function emptyRecruitment(): RecruitmentInput {
  return {
    ngayTiepNhanHoSo: null,
    ngaySinh: null,
    ghiChu: '',
    ngayTiepNhan: null,
    ho: '',
    tenDem: '',
    ten: '',
    gioiTinh: '',
    soCCCD: '',
    ngayCap: null,
    noiCap: '',
    soDienThoai: '',
    email: '',
    tongThuNhapThoaThuan: null,
    luongCoBan: null,
    luongThuViec: null,
    maBoPhanDuKien: '',
    maChucVuDuKien: '',
    ngayBatDauLamViec: null,
  };
}

export function validateRecruitment(input: RecruitmentInput): RecruitmentValidation {
  const errors: RecruitmentValidation = {};
  const required = [
    ['ho', 'họ'],
    ['tenDem', 'tên đệm'],
    ['ten', 'tên'],
    ['gioiTinh', 'giới tính'],
    ['maBoPhanDuKien', 'bộ phận dự kiến'],
    ['maChucVuDuKien', 'chức vụ dự kiến'],
  ] as const;
  for (const [key, label] of required)
    if (!String(input[key]).trim()) errors[key] = 'Vui lòng nhập ' + label + '.';
  if (input.ho.length > 10) errors.ho = 'Họ tối đa 10 ký tự.';
  if (input.tenDem.length > 30) errors.tenDem = 'Tên đệm tối đa 30 ký tự.';
  if (input.ten.length > 20) errors.ten = 'Tên tối đa 20 ký tự.';
  if (input.soDienThoai.length > 13) errors.soDienThoai = 'Số điện thoại tối đa 13 ký tự.';
  if (input.email && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email) || input.email.length > 100))
    errors.email = 'Email không đúng định dạng.';
  for (const key of ['tongThuNhapThoaThuan', 'luongCoBan', 'luongThuViec'] as const)
    if (
      typeof input[key] !== 'number' ||
      !Number.isFinite(input[key]) ||
      input[key]! < 0 ||
      input[key]! > 9999999999999999
    )
      errors[key] = 'Vui lòng nhập số tiền lớn hơn hoặc bằng 0.';
  if (input.soCCCD.trim().length > 13) errors.soCCCD = 'Số CCCD tối đa 13 ký tự.';
  if (input.noiCap.trim().length > 5) errors.noiCap = 'Mã nơi cấp tối đa 5 ký tự.';
  if (input.ghiChu.length > 255) errors.ghiChu = 'Ghi chú tối đa 255 ký tự.';
  if (!['M', 'F', 'O'].includes(input.gioiTinh)) errors.gioiTinh = 'Vui lòng chọn giới tính.';
  for (const key of ['ngaySinh', 'ngayTiepNhanHoSo', 'ngayTiepNhan', 'ngayBatDauLamViec'] as const)
    if (input[key] && !validContractDate(input[key]!)) errors[key] = 'Ngày không hợp lệ.';
  const today = new Date().toLocaleDateString('sv-SE');
  if (input.ngaySinh && input.ngaySinh > today)
    errors.ngaySinh = 'Ngày sinh không được ở tương lai.';
  if (
    input.ngayCap &&
    (input.ngayCap > today || (input.ngaySinh && input.ngayCap < input.ngaySinh))
  )
    errors.ngayCap = 'Ngày cấp phải từ ngày sinh đến hiện tại.';
  if (input.ngayTiepNhan && input.ngayTiepNhanHoSo && input.ngayTiepNhan < input.ngayTiepNhanHoSo)
    errors.ngayTiepNhan = 'Ngày tiếp nhận phải từ ngày tiếp nhận hồ sơ.';
  if (input.ngayCap && !validContractDate(input.ngayCap))
    errors.ngayCap = 'Ngày cấp không hợp lệ. Vui lòng nhập theo định dạng dd/mm/yyyy.';
  return errors;
}

// This is workflow progress, not a historical audit log: the table has no event history.
export function recruitmentTimeline(record?: RecruitmentRecord | null) {
  const current = record?.trangThai || '1';
  let path: RecruitmentStatus[] = ['1', '2', '5', '6'];
  if (current === '3') path = ['1', '3'];
  if (current === '4') path = record?.ngayTiepNhan ? ['1', '2', '4'] : ['1', '4'];
  const index = path.indexOf(current);
  return path.map((status, i) => ({
    status,
    label: recruitmentStatusLabels[status],
    current: i === index,
    complete: i < index,
    stopped: status === '3' || status === '4',
    date:
      status === '1'
        ? record?.ngayTiepNhanHoSo
        : status === '2'
          ? record?.ngayTiepNhan
          : status === '5'
            ? record?.ngayBatDauLamViec
            : null,
  }));
}
