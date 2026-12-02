import { describe, expect, it } from 'vitest';
import {
  eightHourEnd,
  flexibleManualShift,
  manualDayOffShift,
  manualCells,
  manualPayload,
  manualWeek,
  manualWorkingDayCount,
  setManualShift,
  setManualWeekShift,
} from './schedule-manual';
import { withAssignedEmployees } from './schedule-roster';
import type { Assignment, Shift } from '@/types/schedule';

const employee = { code: 'NV01', name: 'Nguyễn An', departmentCode: '01', positionCode: 'CV01' };
const shift: Shift = {
  id: 'D001',
  code: 'D',
  name: 'Hành chính',
  startTime: '08:00',
  endTime: '17:00',
  crossDay: false,
  scheduleType: 'ADMINISTRATIVE',
  active: true,
  displayColor: '#2563eb',
};
const original: Assignment = {
  id: '9007199254740993',
  employeeId: 'NV01',
  employeeName: 'Nguyễn An',
  departmentCode: '01',
  departmentName: 'Khoa A',
  positionCode: 'CV02',
  date: '2099-11-02',
  shiftId: 'D001',
  startTime: '08:00',
  endTime: '17:00',
  scheduleType: 'ADMINISTRATIVE',
  status: 'SCHEDULED',
  note: '',
  revision: 1,
  apiStatus: '1',
};
const days = manualWeek('2099-11-04');

describe('manual weekly calendar', () => {
  it('builds a Monday to Sunday week, including month and year boundaries', () => {
    expect(days).toEqual([
      '2099-11-02',
      '2099-11-03',
      '2099-11-04',
      '2099-11-05',
      '2099-11-06',
      '2099-11-07',
      '2099-11-08',
    ]);
    expect(manualWeek('2027-01-01')).toEqual([
      '2026-12-28',
      '2026-12-29',
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
      '2027-01-03',
    ]);
  });
  it('includes all employees and empty days, preserving persisted IDs and actual hours', () => {
    const cells = manualCells([employee, { ...employee, code: 'NV02' }], days, [original], days[0]);
    expect(cells).toHaveLength(14);
    expect(cells[0]).toMatchObject({
      original: { id: '9007199254740993' },
      shiftId: 'D001',
      startTime: '08:00',
      endTime: '17:00',
      dirty: false,
    });
    expect(cells[7]).toMatchObject({ shiftId: '', dirty: false, blocked: false });
    expect(manualPayload(cells)).toEqual([]);
  });
  it('sends only changed cells: existing ID for updates, null for inserts and endpoint metadata', () => {
    const cells = manualCells([employee], days, [original], days[0]);
    setManualShift(cells[0], {
      ...shift,
      id: 'N001',
      startTime: '22:00',
      endTime: '06:00',
      crossDay: true,
    });
    setManualShift(cells[1], shift);
    expect(manualPayload(cells)).toEqual([
      {
        id: original.id,
        maNhanVien: 'NV01',
        maBoPhan: '01',
        maChucVu: 'CV02',
        maCa: 'N001',
        ngayLamViec: days[0],
        thoiGianBatDau: `${days[0]}T22:00:00Z`,
        thoiGianKetThuc: `${days[1]}T06:00:00Z`,
      },
      {
        id: null,
        maNhanVien: 'NV01',
        maBoPhan: '01',
        maChucVu: 'CV01',
        maCa: 'D001',
        ngayLamViec: days[1],
        thoiGianBatDau: `${days[1]}T08:00:00Z`,
        thoiGianKetThuc: `${days[1]}T17:00:00Z`,
      },
    ]);
    setManualShift(cells[0], shift);
    expect(cells[0].dirty).toBe(false);
    setManualShift(cells[1], undefined);
    expect(manualPayload(cells)).toEqual([]);
  });
  it('detects flexible shifts ending in XX and computes exactly eight hours overnight', () => {
    const flexible = { ...shift, id: 'ABXXX', code: 'F' };
    expect(flexibleManualShift(flexible)).toBe(true);
    expect(flexibleManualShift({ ...shift, id: 'D001', code: 'F' })).toBe(false);
    expect(flexibleManualShift({ ...shift, id: 'F001', code: 'AAXX' })).toBe(true);
    expect(flexibleManualShift({ ...shift, id: 'AAXX', code: 'F' })).toBe(true);
    const [cell] = manualCells([employee], ['2099-12-31'], [], '2099-01-01');
    setManualShift(cell, flexible, '20:30');
    expect(manualPayload([cell])[0]).toMatchObject({
      thoiGianBatDau: '2099-12-31T20:30:00Z',
      thoiGianKetThuc: '2100-01-01T04:30:00Z',
    });
    expect(eightHourEnd('00:00')).toBe('08:00');
    expect(eightHourEnd('24:00')).toBe('');
    expect(() => setManualShift(cell, flexible, '')).toThrow('scheduleManual.errors.time');
  });
  it('protects past dates, leave, locked non-manual assignments and uneditable statuses', () => {
    for (const extra of [
      { leaveTypeId: 'NP' },
      { locked: true },
      { apiStatus: '3' },
      { apiStatus: '5' },
    ]) {
      const [cell] = manualCells([employee], [days[0]], [{ ...original, ...extra }], days[0]);
      expect(cell.blocked).toBe(true);
      setManualShift(cell, { ...shift, id: 'N001' });
      expect(cell.dirty).toBe(false);
    }
    expect(manualCells([employee], [days[0]], [], days[1])[0].blocked).toBe(true);
    expect(
      manualCells([employee], [days[0]], [original, { ...original, id: '2' }], days[0])[0].blocked,
    ).toBe(true);
  });
  it('allows subsequent editing of fixed manual schedules in editable statuses', () => {
    const [cell] = manualCells(
      [employee],
      [days[0]],
      [{ ...original, locked: true, assignmentSource: 'M' }],
      days[0],
    );
    expect(cell.blocked).toBe(false);
    setManualShift(cell, { ...shift, id: 'N001' });
    expect(manualPayload([cell])[0].id).toBe(original.id);
    expect(
      manualCells(
        [employee],
        [days[0]],
        [{ ...original, locked: true, assignmentSource: 'M', apiStatus: '3' }],
        days[0],
      )[0].blocked,
    ).toBe(true);
  });
  it('supports zero-duration day-off shifts without inventing eight working hours', () => {
    const [cell] = manualCells([employee], [days[0]], [], days[0]);
    const dayOff = { ...shift, id: 'DO000', startTime: '09:00', endTime: '17:00' };
    expect(manualDayOffShift(dayOff)).toBe(true);
    setManualShift(cell, dayOff);
    const payload = manualPayload([cell])[0];
    expect(payload).toMatchObject({
      maCa: 'DO000',
      thoiGianBatDau: `${days[0]}T00:00:00Z`,
      thoiGianKetThuc: `${days[0]}T00:00:00Z`,
    });
  });
  it('automatically marks the seventh day DO000 after six work days and blocks a seventh shift', () => {
    const week = manualCells([employee], days, [], days[0]);
    const dayOff: Shift = {
      ...shift,
      id: 'DO000',
      code: 'DO000',
      startTime: '00:00',
      endTime: '00:00',
    };
    const shifts = [shift, dayOff];
    for (const cell of week.slice(0, 5)) setManualWeekShift(week, cell, shift, shifts);
    setManualWeekShift(week, week[5], shift, shifts);

    expect(week[6]).toMatchObject({ shiftId: 'DO000', startTime: '00:00', endTime: '00:00' });
    expect(manualWorkingDayCount(week, shifts)).toBe(6);
    expect(manualPayload(week).map((row) => row.maCa)).toEqual([
      'D001',
      'D001',
      'D001',
      'D001',
      'D001',
      'D001',
      'DO000',
    ]);

    expect(() => setManualWeekShift(week, week[6], shift, shifts)).toThrow(
      'scheduleManual.errors.maxDays',
    );
    expect(week[6].shiftId).toBe('DO000');
    expect(manualWorkingDayCount(week, shifts)).toBe(6);
  });
  it('rolls back the sixth-day change when DO000 is unavailable', () => {
    const week = manualCells([employee], days, [], days[0]);
    for (const cell of week.slice(0, 5)) setManualWeekShift(week, cell, shift, [shift]);

    expect(() => setManualWeekShift(week, week[5], shift, [shift])).toThrow(
      'scheduleManual.errors.dayOffUnavailable',
    );
    expect(week[5]).toMatchObject({ shiftId: '', dirty: false });
    expect(manualWorkingDayCount(week, [shift])).toBe(5);
  });
});

it('keeps fully scheduled employees visible without mutating the directory or mixing departments', () => {
  const roster = [{ code: 'NV02', name: 'B', department: 'Khoa A' }];
  const assignments = [
    original,
    { ...original, id: '3', shiftId: 'N001' },
    { ...original, employeeId: 'NV03', departmentCode: '02' },
  ];
  const result = withAssignedEmployees(roster, assignments, '01');
  expect(result.map((item) => item.code)).toEqual(['NV02', 'NV01']);
  expect(result[1]).toMatchObject({ name: 'Nguyễn An', department: 'Khoa A' });
  expect(roster).toHaveLength(1);
  expect(withAssignedEmployees([], assignments)).toHaveLength(2);
});
