export const insuranceTypes = [
  { code: 'BHXH', label: 'Bảo hiểm xã hội' },
  { code: 'BHYT', label: 'Bảo hiểm y tế' },
  { code: 'BHTN', label: 'Bảo hiểm thất nghiệp' },
] as const;

export const contributionGroups = [
  { code: 'DN', label: 'Doanh nghiệp', icon: 'pi-building' },
  { code: 'NLD', label: 'Người lao động', icon: 'pi-users' },
] as const;

type Group = (typeof contributionGroups)[number]['code'];
type Insurance = (typeof insuranceTypes)[number]['code'];
type RateField = `tyLe${Group}${Insurance}`;
export const rateField = (group: Group, insurance: Insurance): RateField =>
  `tyLe${group}${insurance}`;

interface RateSettings {
  tuNgay: string;
  denNgay: string | null;
  apDung: boolean;
  ghiChu: string | null;
}

export type InsuranceRateInput = RateSettings & Record<RateField, number>;
export type InsuranceRate = InsuranceRateInput & {
  maCauHinh: number;
  createdAt: string | null;
  createdBy: string | null;
  updatedAt: string | null;
  updatedBy: string | null;
};
export type RateForm = RateSettings & Record<RateField, string>;

export function rateForm(record?: InsuranceRate): RateForm {
  return {
    tuNgay: record?.tuNgay ?? '',
    denNgay: record?.denNgay ?? '',
    apDung: record?.apDung ?? true,
    ghiChu: record?.ghiChu ?? '',
    tyLeDNBHXH: String(record?.tyLeDNBHXH ?? ''),
    tyLeDNBHYT: String(record?.tyLeDNBHYT ?? ''),
    tyLeDNBHTN: String(record?.tyLeDNBHTN ?? ''),
    tyLeNLDBHXH: String(record?.tyLeNLDBHXH ?? ''),
    tyLeNLDBHYT: String(record?.tyLeNLDBHYT ?? ''),
    tyLeNLDBHTN: String(record?.tyLeNLDBHTN ?? ''),
  };
}

function validDate(value: string) {
  const parsed = new Date(value + 'T00:00:00Z');
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    value >= '0001-01-01' &&
    Number.isFinite(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
}

export function parseRate(value: string | number): number | null {
  const text = String(value).trim().replace(',', '.');
  if (!/^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/.test(text)) return null;
  const rate = Number(text);
  return rate <= 100 ? rate : null;
}

export const rateNoteLimit = 255;
export const invalidRateMessage = 'Nhập tỷ lệ từ 0 đến 100, tối đa 2 chữ số thập phân.';
export const invalidEndDateMessage = 'Ngày kết thúc phải từ ngày bắt đầu trở đi.';

export function validateRateForm(form: RateForm) {
  const errors: Partial<Record<keyof RateForm, string>> = {};
  if (!validDate(form.tuNgay) || form.tuNgay === '0001-01-01')
    errors.tuNgay = form.tuNgay ? 'Ngày bắt đầu không hợp lệ.' : 'Nhập ngày bắt đầu.';
  if (form.denNgay && !validDate(form.denNgay)) errors.denNgay = 'Ngày kết thúc không hợp lệ.';
  else if (form.denNgay && !errors.tuNgay && form.denNgay < form.tuNgay)
    errors.denNgay = invalidEndDateMessage;
  for (const group of contributionGroups) {
    for (const insurance of insuranceTypes) {
      const field = rateField(group.code, insurance.code);
      if (parseRate(form[field]) === null)
        errors[field] = form[field].trim() ? invalidRateMessage : 'Nhập tỷ lệ đóng.';
    }
  }
  if ((form.ghiChu?.trim().length ?? 0) > rateNoteLimit)
    errors.ghiChu = `Ghi chú tối đa ${rateNoteLimit} ký tự.`;
  return errors;
}

export function rateInput(form: RateForm): InsuranceRateInput {
  return {
    tuNgay: form.tuNgay,
    denNgay: form.denNgay || null,
    ghiChu: form.ghiChu?.trim() || null,
    apDung: form.apDung,
    tyLeDNBHXH: Number(form.tyLeDNBHXH.replace(',', '.')),
    tyLeDNBHYT: Number(form.tyLeDNBHYT.replace(',', '.')),
    tyLeDNBHTN: Number(form.tyLeDNBHTN.replace(',', '.')),
    tyLeNLDBHXH: Number(form.tyLeNLDBHXH.replace(',', '.')),
    tyLeNLDBHYT: Number(form.tyLeNLDBHYT.replace(',', '.')),
    tyLeNLDBHTN: Number(form.tyLeNLDBHTN.replace(',', '.')),
  };
}

export function totalRate(record: RateForm | InsuranceRate, ...groups: Group[]) {
  let hundredths = 0;
  for (const group of groups) {
    for (const insurance of insuranceTypes) {
      const value = parseRate(record[rateField(group, insurance.code)]);
      if (value === null) return null;
      hundredths += Math.round(value * 100);
    }
  }
  return hundredths / 100;
}

const rateNumber = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 });
export const formatRate = (rate: number | null) =>
  rate === null ? '—' : rateNumber.format(rate) + '%';
export const formatRateDate = (date: string) => date.split('-').reverse().join('/');
