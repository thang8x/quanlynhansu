import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
vi.mock('@/services/modules/record.service', () => ({ recordService: {} }));
import {
  planningWindow,
  createDocument,
  latestVersion,
  canTransition,
  canWrite,
  sampleEmployees,
  totals,
  departmentTotals,
  validateEmployees,
  comparable,
  seedDocuments,
} from './budget';
import { budgetRoutes, historicalBudgetRedirect } from './budget.routes';
import type { RouteLocationNormalized } from 'vue-router';
beforeEach(() => vi.setSystemTime(new Date('2026-11-27T10:00:00+07:00')));
afterEach(() => vi.useRealTimers());

describe('Phase 1 payroll budget rules', () => {
  it.each([
    ['2026-11', '2026-11-30'],
    ['2024-02', '2024-02-29'],
    ['2026-02', '2026-02-28'],
    ['2026-12', '2026-12-31'],
  ])('plans from day 20 through the end of %s', (period, end) => {
    expect(planningWindow(period)).toEqual({ from: period + '-20', to: end });
  });
  it('rejects invalid periods', () => expect(() => planningWindow('2026-13')).toThrow());
  it('keeps employee income and employer costs distinct and aggregates departments once', () => {
    const employees = sampleEmployees('2026-11'),
      summary = totals(employees),
      departments = departmentTotals(employees);
    expect(summary.total).toBe(summary.income + summary.insurance);
    expect(departments.reduce((sum, item) => sum + item.total, 0)).toBe(summary.total);
    expect(departments.reduce((sum, item) => sum + item.count, 0)).toBe(employees.length);
  });
  it('reports missing source data and never substitutes salary for a missing insurance base', () => {
    const rows = sampleEmployees('2026-11', 'issues'),
      issues = validateEmployees(rows);
    expect(issues.filter((issue) => issue.critical)).toHaveLength(5);
    expect(issues.filter((issue) => !issue.critical)).toHaveLength(1);
    expect(rows[1].monthlySalary).toBeGreaterThan(0);
    expect(rows[1].insuranceBase).toBeNull();
    expect(rows[1].insurance).toBe(0);
    expect(rows[3].allowance).toBe(0);
  });
  it('blocks submission before calculation or with critical validation errors', () => {
    const doc = createDocument('2026-11');
    expect(canTransition(doc, latestVersion(doc), 'submit', 'HR')).toBe(false);
    const invalid = createDocument('2026-11', true, 'issues');
    expect(canTransition(invalid, latestVersion(invalid), 'submit', 'HR')).toBe(false);
  });
  it('enforces the HR, Accounting and Owner sequence', () => {
    const doc = createDocument('2026-11', true),
      version = latestVersion(doc);
    expect(canTransition(doc, version, 'submit', 'OWNER')).toBe(false);
    expect(canTransition(doc, version, 'approve', 'OWNER')).toBe(false);
    expect(canTransition(doc, version, 'submit', 'HR')).toBe(true);
    version.status = 'SUBMITTED';
    expect(canTransition(doc, version, 'review', 'HR')).toBe(false);
    expect(canTransition(doc, version, 'review', 'ACCOUNTING')).toBe(true);
    version.status = 'REVIEWED';
    expect(canTransition(doc, version, 'approve', 'OWNER')).toBe(true);
    version.status = 'APPROVED';
    expect(canWrite(doc, version)).toBe(false);
    expect(canTransition(doc, version, 'cancel', 'HR')).toBe(false);
  });
  it.each(['2026-10', '2026-12'])(
    'makes non-current period %s read-only even if its version is draft',
    (period) => {
      const doc = createDocument(period, true),
        version = latestVersion(doc);
      expect(canWrite(doc, version)).toBe(false);
      expect(canTransition(doc, version, 'submit', 'HR')).toBe(false);
    },
  );
  it('compares actual payroll only for identical currency and planning dates', () => {
    const doc = seedDocuments()[1];
    expect(comparable(doc)).toBe(true);
    doc.actual!.from = doc.period + '-01';
    expect(comparable(doc)).toBe(false);
    doc.actual!.from = doc.from;
    doc.actual!.currency = 'USD';
    expect(comparable(doc)).toBe(false);
  });
  it('defines exactly six screens and redirects direct past-period detail/review links to reports', () => {
    expect(budgetRoutes).toHaveLength(6);
    expect(new Set(budgetRoutes.map((route) => route.name)).size).toBe(6);
    expect(
      historicalBudgetRedirect({
        params: { id: 'DTL-202610' },
        query: { version: '1' },
      } as unknown as RouteLocationNormalized),
    ).toEqual({ name: 'budget-reports', query: { period: '2026-10', version: '1' } });
  });
});
