import { describe, expect, it } from 'vitest';
import { emptyDecision, decisionEmployees, seedDecisions } from '@/mock/employee-decisions';
import {
  canDecisionAction,
  incomeDelta,
  clone,
  decisionToday,
  snapshotInsurance,
  transitionDecision,
  validateDecision,
} from './decision-domain';
import { canEmployeeDecisionModule } from './decision-access';
const admin = { id: 'admin', name: 'Admin', role: 'Admin' as const };
function draft() {
  const doc = emptyDecision('TEST', 'admin', 'Admin');
  doc.title = 'Điều chỉnh thử';
  doc.departments = ['Lễ tân'];
  const employee = decisionEmployees[0];
  doc.changes = [
    {
      employeeId: employee.id,
      before: clone(employee.snapshot),
      after: clone(employee.snapshot),
      effectiveDate: doc.effectiveDate,
    },
  ];
  return doc;
}
describe('employee decision prototype domain', () => {
  it('has nine seed documents with the Stitch workflow states', () => {
    const rows = seedDecisions();
    expect(rows).toHaveLength(9);
    expect(rows.filter((row) => row.status === 'Draft')).toHaveLength(2);
    expect(rows.filter((row) => row.status === 'Issued')).toHaveLength(2);
  });
  it('computes insurance only from configured salary components', () => {
    expect(
      snapshotInsurance({
        department: 'A',
        position: 'B',
        components: { BASE: 10500000, POSITION: 2500000, LANGUAGE: 1000000, MEAL: 800000 },
      }),
    ).toBe(13000000);
  });
  it('validates required fields, date order, employee scope, duplicate employees and negative amounts', () => {
    const doc = draft();
    expect(validateDecision(doc)).toEqual([]);
    doc.effectiveDate = '2026-02-30';
    doc.changes[0].after.components.BASE = -1;
    doc.changes.push(clone(doc.changes[0]));
    expect(validateDecision(doc).length).toBeGreaterThanOrEqual(3);
  });
  it('requires every source-department HOD before HR and BOD approval', () => {
    const doc = draft();
    const second = decisionEmployees[1];
    doc.departments.push(second.snapshot.department);
    doc.changes.push({
      employeeId: second.id,
      before: clone(second.snapshot),
      after: clone(second.snapshot),
      effectiveDate: doc.effectiveDate,
    });
    transitionDecision(doc, 'submit', admin);
    expect(doc.status).toBe('PendingHOD');
    expect(canDecisionAction(doc, 'approve', { id: 'hr', name: 'HR', role: 'HR Manager' })).toBe(
      false,
    );
    expect(
      canDecisionAction(doc, 'approve', {
        id: 'hod',
        name: 'HOD',
        role: 'HOD',
        department: 'Kỹ thuật',
      }),
    ).toBe(false);
    transitionDecision(doc, 'approve', {
      id: 'hod',
      name: 'HOD',
      role: 'HOD',
      department: 'Lễ tân',
    });
    expect(doc.status).toBe('PendingHOD');
    transitionDecision(doc, 'approve', {
      id: 'hod2',
      name: 'HOD2',
      role: 'HOD',
      department: 'Nhà hàng',
    });
    expect(doc.status).toBe('PendingHR');
    transitionDecision(doc, 'approve', { id: 'hr', name: 'HR', role: 'HR Manager' });
    expect(doc.status).toBe('PendingBOD');
    transitionDecision(doc, 'approve', { id: 'owner', name: 'Owner', role: 'Owner' });
    expect(doc.status).toBe('PendingIssue');
    expect(canDecisionAction(doc, 'issue', { id: 'owner', name: 'Owner', role: 'Owner' })).toBe(
      false,
    );
    expect(canDecisionAction(doc, 'issue', admin)).toBe(true);
  });
  it('requires reasons for rejection and revision and protects other authors drafts', () => {
    const doc = draft();
    expect(canDecisionAction(doc, 'edit', { id: 'someone', name: 'HR', role: 'HR Staff' })).toBe(
      false,
    );
    transitionDecision(doc, 'submit', admin);
    expect(() => transitionDecision(doc, 'return', admin)).toThrow();
    transitionDecision(doc, 'return', admin, 'Cần sửa');
    expect(doc.status).toBe('Returned');
    expect(canDecisionAction(doc, 'delete', admin)).toBe(false);
  });
  it('does not grant new decision permissions through broad fallback role rules', () => {
    expect(canEmployeeDecisionModule('HOD', 'view')).toBe(true);
    expect(canEmployeeDecisionModule('HOD', 'create')).toBe(false);
    expect(canEmployeeDecisionModule('Owner', 'issue')).toBe(false);
    expect(canEmployeeDecisionModule('HR Staff', 'approve')).toBe(false);
    expect(canEmployeeDecisionModule('HR Manager', 'simulate')).toBe(false);
    expect(canEmployeeDecisionModule('Staff')).toBe(false);
  });
  it('uses Bangkok calendar dates at the UTC boundary', () => {
    expect(decisionToday(new Date('2026-11-30T18:00:00Z'))).toBe('2026-12-01');
  });
});
it('accepts master category 09 types outside the old static labels', () => {
  const doc = draft();
  doc.typeCode = '09010';
  doc.types = ['Loại từ master'];
  expect(validateDecision(doc)).toEqual([]);
  doc.typeCode = '08001';
  expect(validateDecision(doc)).toContain('Chọn đúng một loại quyết định.');
});
it('enforces phase 1 roles and ownership independently of legacy approval steps', () => {
  const doc = draft();
  doc.apiStatus = '02';
  doc.creatorId = 'admin';
  expect(canDecisionAction(doc, 'approve', { id: 'hod', name: 'HOD', role: 'HOD' })).toBe(false);
  expect(canDecisionAction(doc, 'approve', admin)).toBe(true);
  doc.apiStatus = '04';
  expect(canDecisionAction(doc, 'return', admin)).toBe(true);
  expect(canDecisionAction(doc, 'issue', admin)).toBe(true);
  doc.apiStatus = '03';
  expect(canDecisionAction(doc, 'edit', { id: 'someone', name: 'HR', role: 'HR Staff' })).toBe(
    false,
  );
  doc.apiStatus = '99';
  expect(canDecisionAction(doc, 'edit', admin)).toBe(false);
  expect(canDecisionAction(doc, 'issue', admin)).toBe(false);
});
it('does not aggregate percentage values or different periods as a monthly cost', () => {
  const doc = draft();
  doc.apiStatus = '01';
  doc.changes[0].salaryDetails = [
    {
      id: '1',
      thanhPhanLuongId: '1',
      giaTriCu: 100,
      giaTriMoi: 110,
      cachTinhCu: 'TY_LE',
      cachTinhMoi: 'TY_LE',
      donViGiaTriCu: 'P',
      donViGiaTriMoi: 'P',
      ngayBatDau: '2026-12-01',
    },
  ];
  expect(Number.isNaN(incomeDelta(doc))).toBe(true);
});
