import { payrollMonth, isPayrollMonth } from '@/views/payroll/payroll-preview';

export type BudgetStatus =
  'DRAFT' | 'SUBMITTED' | 'REVIEWED' | 'APPROVED' | 'RETURNED' | 'REJECTED' | 'CANCELLED';
export type BudgetRole = 'HR' | 'ACCOUNTING' | 'OWNER';
export type BudgetAction = 'submit' | 'review' | 'approve' | 'return' | 'reject' | 'cancel';
export interface BudgetIssue {
  employee: string;
  message: string;
  critical: boolean;
}
export interface BudgetEmployee {
  id: string;
  name: string;
  department: string;
  position: string;
  monthlySalary: number | null;
  insuranceBase: number | null;
  contractValid: boolean;
  allowanceApproved: boolean;
  base: number;
  allowance: number;
  insurance: number;
  variable: number;
  income: number;
  total: number;
}
export interface BudgetVersion {
  number: number;
  status: BudgetStatus;
  createdAt: string;
  calculated: boolean;
  creator: string;
  assumption: string;
  source: 'complete' | 'issues';
  employees: BudgetEmployee[];
  issues: BudgetIssue[];
  history: { at: string; actor: string; message: string }[];
}
export interface ActualSnapshot {
  status: 'COMPLETE';
  from: string;
  to: string;
  currency: string;
  base: number;
  allowance: number;
  insurance: number;
  variable: number;
}
export interface BudgetDocument {
  id: string;
  period: string;
  from: string;
  to: string;
  currency: 'VND';
  versions: BudgetVersion[];
  actual?: ActualSnapshot;
}
export const statusLabels: Record<BudgetStatus, string> = {
  DRAFT: 'Nháp',
  SUBMITTED: 'Chờ kế toán',
  REVIEWED: 'Chờ Owner duyệt',
  APPROVED: 'Đã duyệt',
  RETURNED: 'Yêu cầu sửa',
  REJECTED: 'Từ chối',
  CANCELLED: 'Đã hủy',
};
export const roleLabels: Record<BudgetRole, string> = {
  HR: 'Nhân sự',
  ACCOUNTING: 'Kế toán',
  OWNER: 'Owner',
};
export const defaultAssumption =
  'Làm việc toàn thời gian theo lịch bình thường từ ngày 20 đến cuối tháng.';
export function planningWindow(period: string) {
  if (!isPayrollMonth(period)) throw new Error('Tháng dự toán không hợp lệ.');
  const [year, month] = period.split('-').map(Number);
  return {
    from: period + '-20',
    to: period + '-' + new Date(Date.UTC(year, month, 0)).getUTCDate(),
  };
}
export function monthOffset(period: string, offset: number) {
  const [year, month] = period.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1 + offset, 1)).toISOString().slice(0, 7);
}
export const money = (value: number) =>
  new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 }).format(value) + ' ₫';
export const dateLabel = (value: string) => value.slice(0, 10).split('-').reverse().join('/');
export const periodLabel = (value: string) => value.slice(5) + '/' + value.slice(0, 4);
export function totals(rows: BudgetEmployee[]) {
  return rows.reduce(
    (sum, row) => ({
      base: sum.base + row.base,
      allowance: sum.allowance + row.allowance,
      insurance: sum.insurance + row.insurance,
      variable: sum.variable + row.variable,
      income: sum.income + row.income,
      total: sum.total + row.total,
    }),
    { base: 0, allowance: 0, insurance: 0, variable: 0, income: 0, total: 0 },
  );
}
export function departmentTotals(rows: BudgetEmployee[]) {
  return [...new Set(rows.map((row) => row.department || 'Chưa có bộ phận'))].map((department) => {
    const employees = rows.filter((row) => (row.department || 'Chưa có bộ phận') === department);
    return { department, count: employees.length, ...totals(employees) };
  });
}
export function validateEmployees(rows: BudgetEmployee[]): BudgetIssue[] {
  const issues: BudgetIssue[] = [];
  for (const row of rows) {
    const add = (message: string, critical = true) =>
      issues.push({ employee: row.id, message, critical });
    if (row.monthlySalary == null || row.monthlySalary <= 0) add('Thiếu lương trong hợp đồng.');
    if (row.insuranceBase == null || row.insuranceBase <= 0)
      add('Thiếu lịch sử mức đóng BHXH đã duyệt.');
    if (!row.contractValid) add('Hợp đồng không có hiệu lực trong khoảng dự toán.');
    if (!row.department || !row.position) add('Thiếu bộ phận hoặc chức vụ.');
    if (!row.name.trim()) add('Thông tin nhân viên không hợp lệ.');
    if (!row.allowanceApproved) add('Phụ cấp chưa duyệt đã được loại khỏi dự toán.', false);
  }
  if (!rows.length)
    issues.push({
      employee: 'Toàn khách sạn',
      message: 'Chưa có nhân sự trong phạm vi dự toán.',
      critical: true,
    });
  return issues;
}
export function canWrite(
  document: BudgetDocument,
  version: BudgetVersion,
  current = payrollMonth(),
) {
  return document.period === current && ['DRAFT', 'RETURNED'].includes(version.status);
}
export function canTransition(
  document: BudgetDocument,
  version: BudgetVersion,
  action: BudgetAction,
  role: BudgetRole,
  current = payrollMonth(),
) {
  if (document.period !== current) return false;
  const status = version.status;
  if (action === 'submit')
    return (
      role === 'HR' &&
      ['DRAFT', 'RETURNED'].includes(status) &&
      version.calculated &&
      !version.issues.some((issue) => issue.critical)
    );
  if (action === 'review') return role === 'ACCOUNTING' && status === 'SUBMITTED';
  if (action === 'approve') return role === 'OWNER' && status === 'REVIEWED';
  if (action === 'return' || action === 'reject')
    return (
      (role === 'ACCOUNTING' && status === 'SUBMITTED') ||
      (role === 'OWNER' && status === 'REVIEWED')
    );
  return role === 'HR' && ['DRAFT', 'RETURNED'].includes(status);
}
export function latestVersion(document: BudgetDocument) {
  return document.versions[document.versions.length - 1];
}
export function comparable(document: BudgetDocument) {
  const actual = document.actual;
  return (
    !!actual &&
    actual.status === 'COMPLETE' &&
    actual.currency === document.currency &&
    actual.from === document.from &&
    actual.to === document.to
  );
}

// Demo policies and amounts are illustrative, independent of attendance and production APIs.
export function sampleEmployees(
  period: string,
  source: 'complete' | 'issues' = 'complete',
): BudgetEmployee[] {
  const names = [
    'Nguyễn Minh Anh',
    'Trần Hoàng Nam',
    'Lê Thu Hà',
    'Phạm Quốc Huy',
    'Võ Ngọc Lan',
    'Đặng Thanh Tùng',
    'Bùi Phương Thảo',
    'Đỗ Đức Long',
    'Ngô Mai Chi',
    'Hoàng Tuấn Kiệt',
    'Vũ Khánh Linh',
    'Dương Hải Yến',
  ];
  const departments = ['Lễ tân', 'Buồng phòng', 'Ẩm thực', 'Kỹ thuật', 'Nhân sự', 'Tài chính'];
  const window = planningWindow(period);
  let plannedDays = 0;
  for (
    let date = new Date(window.from + 'T00:00:00Z');
    date.toISOString().slice(0, 10) <= window.to;
    date.setUTCDate(date.getUTCDate() + 1)
  ) {
    if (date.getUTCDay() !== 0) plannedDays++;
  }
  return names.map((name, index) => {
    const salary = 9000000 + (index % 5) * 1500000;
    const base = Math.round((salary * plannedDays) / 26);
    const allowance = Math.round(((900000 + (index % 3) * 300000) * plannedDays) / 26);
    const insuranceBase = 6000000 + (index % 4) * 1000000;
    const insurance = Math.round(insuranceBase * 0.2); // Sample employer policy, not a statutory rate.
    const variable = 200000 + (index % 4) * 100000;
    const row: BudgetEmployee = {
      id: 'NV' + String(index + 1).padStart(4, '0'),
      name,
      department: departments[index % 6],
      position: index < 6 ? 'Chuyên viên' : 'Nhân viên',
      monthlySalary: salary,
      insuranceBase,
      contractValid: true,
      allowanceApproved: true,
      base,
      allowance,
      insurance,
      variable,
      income: base + allowance + variable,
      total: base + allowance + insurance + variable,
    };
    if (source === 'issues') {
      if (index === 0) {
        row.monthlySalary = null;
        row.base = 0;
      }
      if (index === 1) {
        row.insuranceBase = null;
        row.insurance = 0;
      }
      if (index === 2) row.contractValid = false;
      if (index === 3) {
        row.allowanceApproved = false;
        row.allowance = 0;
      }
      if (index === 4) row.position = '';
      if (index === 5) row.name = '';
      row.income = row.base + row.allowance + row.variable;
      row.total = row.income + row.insurance;
    }
    return row;
  });
}
export function createDocument(
  period: string,
  calculated = false,
  source: 'complete' | 'issues' = 'complete',
): BudgetDocument {
  const now = new Date().toISOString();
  const employees = calculated ? sampleEmployees(period, source) : [];
  return {
    id: 'DTL-' + period.replace('-', ''),
    period,
    ...planningWindow(period),
    currency: 'VND',
    versions: [
      {
        number: 1,
        status: 'DRAFT',
        createdAt: now,
        creator: 'HR · Dữ liệu mẫu',
        source,
        calculated,
        assumption: defaultAssumption,
        employees,
        issues: calculated ? validateEmployees(employees) : [],
        history: [{ at: now, actor: 'HR', message: 'Khởi tạo dự toán toàn khách sạn.' }],
      },
    ],
  };
}
export function seedDocuments(current = payrollMonth()): BudgetDocument[] {
  return [0, -1, -2].map((offset) => {
    const document = createDocument(monthOffset(current, offset), true);
    if (offset < 0) {
      const version = latestVersion(document);
      version.status = 'APPROVED';
      version.createdAt = document.from + 'T08:00:00+07:00';
      version.history = [
        { at: version.createdAt, actor: 'HR', message: 'Khởi tạo và trình dự toán mẫu.' },
        {
          at: document.from + 'T10:00:00+07:00',
          actor: 'Kế toán',
          message: 'Đã thẩm định dữ liệu mẫu.',
        },
        {
          at: document.from + 'T14:00:00+07:00',
          actor: 'Owner',
          message: 'Đã duyệt snapshot mẫu.',
        },
      ];
      const forecast = totals(version.employees);
      document.actual = {
        status: 'COMPLETE',
        ...planningWindow(document.period),
        currency: 'VND',
        base: Math.round(forecast.base * 1.02),
        allowance: forecast.allowance,
        insurance: forecast.insurance,
        variable: Math.round(forecast.variable * 1.12),
      };
    }
    return document;
  });
}
