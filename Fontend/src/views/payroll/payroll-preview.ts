import { recordService } from '@/services/modules/record.service';
import type { HrRecord } from '@/types/common';

export interface PayrollSetup {
  from: string;
  to: string;
}
export interface PayrollPreview {
  setup?: PayrollSetup;
  prepared?: boolean;
  reviewed?: boolean;
  closed?: boolean;
}

const storageKey = 'hrms-payroll-preview-v1';

export function payrollMonth(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Bangkok',
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(now);
  return (
    parts.find((part) => part.type === 'year')!.value +
    '-' +
    parts.find((part) => part.type === 'month')!.value
  );
}

export function monthBounds(period: string): PayrollSetup {
  const [year, month] = period.split('-').map(Number);
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return { from: period + '-01', to: period + '-' + lastDay };
}

export function isPayrollMonth(period: unknown): period is string {
  return typeof period === 'string' && /^[2-9]\d{3}-(0[1-9]|1[0-2])$/.test(period);
}

export function payrollMonthLabel(period: string) {
  return period.slice(5) + '/' + period.slice(0, 4);
}

export function readPreview(period: string): PayrollPreview {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
    return saved?.[period] ?? {};
  } catch {
    return {};
  }
}

export function savePreview(period: string, preview: PayrollPreview) {
  const saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
  localStorage.setItem(storageKey, JSON.stringify({ ...saved, [period]: preview }));
}

export async function loadPayrollPreview(period: string, _currentMonth: string) {
  const { all } = await recordService.list('payroll', {
    page: 1,
    pageSize: 1,
    search: '',
    filters: {},
    sortField: 'employeeId',
    sortOrder: 1,
  });
  const recent = new Set(all.map((row) => row.period).filter(isPayrollMonth));
  const recorded = all.filter((row) => row.period === period);
  return {
    periods: [...recent].sort().reverse(),
    rows: recorded.map((row) => ({ ...row })),
  };
}

export function payrollTotals(rows: HrRecord[]) {
  return rows.reduce(
    (totals, row) => ({
      gross: totals.gross + (Number(row.gross) || 0),
      net: totals.net + (Number(row.amount) || 0),
      deductions:
        totals.deductions +
        ['insurance', 'tax', 'deductions'].reduce(
          (total, key) => total + (Number(row[key]) || 0),
          0,
        ),
    }),
    { gross: 0, net: 0, deductions: 0 },
  );
}

export function payrollRowIssue(row: HrRecord) {
  const amount = (key: string) => (row[key] == null || row[key] === '' ? NaN : Number(row[key]));
  const [gross, net, insurance, tax, deductions] = [
    'gross',
    'amount',
    'insurance',
    'tax',
    'deductions',
  ].map(amount);
  if (!row.employeeId || ![gross, net, insurance, tax, deductions].every(Number.isFinite))
    return 'Thiếu thông tin tính lương';
  if (Math.abs(gross - insurance - tax - deductions - net) > 0.005)
    return 'Thực lĩnh lệch so với tổng thu nhập và khấu trừ';
  return '';
}
