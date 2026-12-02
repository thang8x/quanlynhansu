import { beforeEach, expect, it, vi } from 'vitest';
import type { HrRecord } from '@/types/common';
import {
  loadPayrollPreview,
  payrollMonth,
  payrollRowIssue,
  payrollTotals,
} from './payroll-preview';

const { list } = vi.hoisted(() => ({ list: vi.fn() }));
vi.mock('@/services/modules/record.service', () => ({ recordService: { list } }));

const fixture = {
  id: '1',
  status: 'draft',
  code: 'PAY-1',
  employeeId: 'NV01',
  name: 'Nhân viên mẫu',
  period: '2026-11',
  gross: 1000,
  amount: 700,
  insurance: 200,
  tax: 95,
  deductions: 5,
} as HrRecord;

beforeEach(() => list.mockResolvedValue({ all: [fixture] }));

it('selects the current month in the operating timezone', () => {
  expect(payrollMonth(new Date('2026-10-31T18:30:00Z'))).toBe('2026-11');
});

it('never relabels payroll data from another month as a historical report', async () => {
  const history = await loadPayrollPreview('2026-10', '2026-11');
  expect(history.periods).toEqual(['2026-11']);
  expect(history.rows).toEqual([]);
  expect((await loadPayrollPreview('2026-11', '2026-11')).rows[0].period).toBe('2026-11');
  expect((await loadPayrollPreview('2026-07', '2026-11')).rows).toEqual([]);
  expect(fixture.period).toBe('2026-11');
});

it('uses stored payroll amounts and flags reconciliation differences', () => {
  expect(payrollTotals([fixture])).toEqual({ gross: 1000, net: 700, deductions: 300 });
  expect(payrollRowIssue(fixture)).toBe('');
  expect(payrollRowIssue({ ...fixture, amount: 750 })).toContain('lệch');
});
