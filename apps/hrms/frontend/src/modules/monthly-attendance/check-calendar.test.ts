import { expect, it } from 'vitest';
import type { AttendanceCheckDetail } from '@/modules/attendance-reconciliation/phase-one.service';
import { buildCheckTables, getIssueDetails } from './check-calendar';

function record(id: string, fields: Partial<AttendanceCheckDetail> = {}): AttendanceCheckDetail {
  return {
    kiemTraKyCongDetailId: id,
    maNhanVien: 'NV01',
    hoTen: 'Nguyễn An',
    ngayChamCong: '2026-11-02',
    congDat: false,
    ...fields,
  } as AttendanceCheckDetail;
}

it('keeps valid work in the calendar when the same day has an issue', () => {
  const passed = record('1', { congDat: 1, maCanhBao: 'W01' });
  const error = record('2', { maLoi: 'E01' });
  const { normal, error: errors, warning } = buildCheckTables([passed, error]);
  expect(normal[0].days.get('2026-11-02')).toEqual({
    date: '2026-11-02',
    codes: ['N'],
    details: [],
  });
  expect(errors[0].days.get('2026-11-02')?.details).toEqual([error]);
  expect(warning[0].days.get('2026-11-02')?.details).toEqual([passed]);
});

it('counts unique dates per employee and keeps every issue record for its drawer', () => {
  const error = record('1', { maLoi: 'E01', maCanhBao: 'W02' });
  const repeated = record('2', { maLoi: 'E01' });
  const otherDay = record('3', { ngayChamCong: '2026-11-03', maLoi: 'E03' });
  const unrecognized = record('4', { ngayChamCong: '2026-11-04', maLoi: 'X01' });
  const { error: errors, warning } = buildCheckTables([error, repeated, otherDay, unrecognized]);
  expect(errors[0].days.size).toBe(2);
  expect(errors[0].days.get('2026-11-02')?.codes).toEqual(['E01']);
  expect(errors[0].days.get('2026-11-02')?.details).toEqual([error, repeated]);
  expect(warning[0].days.get('2026-11-02')?.codes).toEqual(['W02']);
});

it('limits issue tables to the selected code while retaining the valid calendar', () => {
  const day = record('1', { congDat: true, maLoi: 'E01', maCanhBao: 'W02' });
  const { normal, error, warning } = buildCheckTables([day], 'W02');
  expect(normal).toHaveLength(1);
  expect(error).toEqual([]);
  expect(warning[0].days.get('2026-11-02')?.codes).toEqual(['W02']);
});

it('limits the drawer to the clicked employee, date and exact issue code and groups repeated facts', () => {
  const selected = record('1', { maLoi: 'E01', maCa: 'M1', noiDungQuyTac: 'Thiếu log' });
  const duplicate = { ...selected, kiemTraKyCongDetailId: '2' };
  const secondShift = { ...selected, kiemTraKyCongDetailId: '3', maCa: 'A1' };
  const otherEmployee = { ...selected, kiemTraKyCongDetailId: '4', maNhanVien: 'NV02' };
  const otherDate = { ...selected, kiemTraKyCongDetailId: '5', ngayChamCong: '2026-11-03' };
  const otherCode = { ...selected, kiemTraKyCongDetailId: '6', maLoi: 'E010' };
  expect(
    getIssueDetails([selected, duplicate, secondShift, otherEmployee, otherDate, otherCode], {
      employee: selected,
      date: '2026-11-02',
      code: 'E01',
    }),
  ).toEqual([
    { row: selected, copies: 2 },
    { row: secondShift, copies: 1 },
  ]);
});
