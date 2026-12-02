export const recordStatuses: Readonly<Record<string, string>> = {
  CAP_MOI: 'Cấp mới',
  DIEU_CHINH: 'Điều chỉnh',
  CHOT_SO: 'Đã chốt sổ',
};

export const declarationFields = [
  { key: 'maSoThueCaNhan', label: 'Mã số thuế cá nhân', max: 15 },
  { key: 'maTheBHYT', label: 'Mã thẻ BHYT', max: 15 },
  { key: 'maNoiKhamChuaBenh', label: 'Mã nơi khám chữa bệnh', max: 10 },
  { key: 'tenNoiKhamChuaBenh', label: 'Tên nơi khám chữa bệnh', max: 255 },
  { key: 'coQuanCapBaoHiemXaHoi', label: 'Cơ quan cấp BHXH', max: 100 },
  { key: 'tinhThanhPho', label: 'Mã tỉnh/thành phố', max: 5 },
] as const;

type DeclarationText = (typeof declarationFields)[number]['key'] | 'soSoBHXH';
export type DeclarationInput = Record<
  DeclarationText | 'ngayThamGiaCoQuan' | 'ngayLapToKhai',
  string | null
> & {
  dangKyLanDau: boolean;
};

export interface InsuranceEmployee {
  maNV: string;
  hoTen: string | null;
  gioiTinh: string | null;
  ngaySinh: string | null;
  maBoPhan: string | null;
  tenBoPhan: string | null;
  maChucVu: string | null;
  tenChucVu: string | null;
  soDienThoai: string | null;
  diaChiThuongTru: string | null;
  diaChiLienHe: string | null;
}

export type InsuranceRecord = InsuranceEmployee &
  DeclarationInput & {
    trangThaiSo: string;
    ngayCapSo: string | null;
    ngayChotSoBHXH: string | null;
    ngayNghiViec: string | null;
    soQuyetDinh: string | null;
    createdAt: string | null;
    createdBy: string | null;
    updatedAt: string | null;
    updatedBy: string | null;
  };

export const dateLabel = (value: string | null | undefined) =>
  value ? value.slice(0, 10).split('-').reverse().join('/') : '—';

export function employeeFields(employee: InsuranceEmployee | undefined) {
  const gender = employee?.gioiTinh;
  return [
    { label: 'Mã nhân viên', value: employee?.maNV },
    { label: 'Họ và tên', value: employee?.hoTen },
    { label: 'Ngày sinh', value: employee?.ngaySinh && dateLabel(employee.ngaySinh) },
    {
      label: 'Giới tính',
      value: gender === 'M' ? 'Nam' : gender === 'F' ? 'Nữ' : gender === 'O' ? 'Khác' : gender,
    },
    { label: 'Bộ phận', value: employee?.tenBoPhan || employee?.maBoPhan },
    { label: 'Chức vụ', value: employee?.tenChucVu || employee?.maChucVu },
    { label: 'Điện thoại', value: employee?.soDienThoai },
    { label: 'Địa chỉ thường trú', value: employee?.diaChiThuongTru },
    { label: 'Địa chỉ liên hệ', value: employee?.diaChiLienHe },
  ];
}

export function declarationForm(record?: InsuranceRecord): DeclarationInput {
  return {
    dangKyLanDau: record?.dangKyLanDau ?? true,
    soSoBHXH: record?.soSoBHXH ?? '',
    maSoThueCaNhan: record?.maSoThueCaNhan ?? '',
    maTheBHYT: record?.maTheBHYT ?? '',
    maNoiKhamChuaBenh: record?.maNoiKhamChuaBenh ?? '',
    tenNoiKhamChuaBenh: record?.tenNoiKhamChuaBenh ?? '',
    coQuanCapBaoHiemXaHoi: record?.coQuanCapBaoHiemXaHoi ?? '',
    tinhThanhPho: record?.tinhThanhPho?.trim() || null,
    ngayThamGiaCoQuan: record?.ngayThamGiaCoQuan ?? '',
    ngayLapToKhai: record?.ngayLapToKhai ?? '',
  };
}

export function validRecordDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < '0001-01-01') return false;
  const parsed = new Date(value + 'T00:00:00Z');
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export const invalidBook = 'Nhập số sổ BHXH gồm đúng 10 chữ số.';

export function validateDeclaration(input: DeclarationInput) {
  const errors: Partial<Record<keyof DeclarationInput, string>> = {};
  if (!input.dangKyLanDau && !/^\d{10}$/.test(input.soSoBHXH?.trim() ?? ''))
    errors.soSoBHXH = invalidBook;
  for (const { key, max } of declarationFields) {
    if ((input[key]?.trim().length ?? 0) > max) errors[key] = `Tối đa ${max} ký tự.`;
  }
  for (const key of ['ngayThamGiaCoQuan', 'ngayLapToKhai'] as const) {
    if (input[key] && !validRecordDate(input[key])) errors[key] = 'Ngày không hợp lệ.';
  }
  return errors;
}

export function declarationPayload(
  input: DeclarationInput,
  original?: InsuranceRecord,
): DeclarationInput {
  const payload = { ...input };
  for (const { key } of declarationFields) payload[key] = input[key]?.trim() || null;
  payload.soSoBHXH = input.dangKyLanDau
    ? original?.dangKyLanDau
      ? original.soSoBHXH
      : null
    : input.soSoBHXH?.trim() || null;
  payload.ngayThamGiaCoQuan ||= null;
  payload.ngayLapToKhai ||= null;
  return payload;
}
