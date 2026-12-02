import type { Assignment, Shift } from '@/types/schedule';
import type { ManualAssignmentInput } from '@/services/modules/schedule-manual.service';
import { scheduleRange } from './schedule-range';

export interface ManualEmployee {
  code: string;
  name: string;
  departmentCode: string;
  positionCode: string | null;
}
export interface ManualCell {
  employee: ManualEmployee;
  date: string;
  original?: Assignment;
  shiftId: string;
  startTime: string;
  endTime: string;
  crossDay: boolean;
  dirty: boolean;
  blocked: boolean;
}
export const MAX_MANUAL_WORK_DAYS = 6;

export function manualWeek(anchor: string) {
  const { from } = scheduleRange(anchor, 'week');
  const date = new Date(`${from}T12:00:00Z`);
  if (!Number.isFinite(date.getTime())) return [];
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(date);
    day.setUTCDate(day.getUTCDate() + index);
    return day.toISOString().slice(0, 10);
  });
}
export function flexibleManualShift(shift: Shift) {
  return (
    shift.code.trim().toUpperCase().endsWith('XX') || shift.id.trim().toUpperCase().endsWith('XX')
  );
}
export function manualDayOffShift(shift: Shift | undefined, shiftId = '') {
  return [shift?.id, shift?.code, shiftId].some((value) => value?.trim().toUpperCase() === 'DO000');
}
export function manualWorkingDayCount(cells: ManualCell[], shifts: Shift[]) {
  return cells.filter(
    (cell) =>
      !!cell.shiftId &&
      !cell.original?.leaveTypeId &&
      cell.original?.status !== 'LEAVE' &&
      !manualDayOffShift(
        shifts.find((shift) => shift.id === cell.shiftId),
        cell.shiftId,
      ),
  ).length;
}
export function eightHourEnd(start: string) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(start)) return '';
  const minutes = Number(start.slice(0, 2)) * 60 + Number(start.slice(3)) + 480;
  return `${String(Math.floor(minutes / 60) % 24).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}
export function setManualWeekShift(
  cells: ManualCell[],
  cell: ManualCell,
  shift: Shift | undefined,
  shifts: Shift[],
  start?: string,
) {
  const previous = cells.map((item) => ({ cell: item, value: { ...item } }));
  try {
    setManualShift(cell, shift, start);
    const workingDays = manualWorkingDayCount(cells, shifts);
    if (workingDays > MAX_MANUAL_WORK_DAYS) throw new Error('scheduleManual.errors.maxDays');

    const hasDayOff = cells.some((item) =>
      manualDayOffShift(
        shifts.find((option) => option.id === item.shiftId),
        item.shiftId,
      ),
    );
    if (workingDays === MAX_MANUAL_WORK_DAYS && !hasDayOff) {
      const emptyCell = cells.find((item) => !item.shiftId && !item.original && !item.blocked);
      if (emptyCell) {
        const dayOff = shifts.find((option) => manualDayOffShift(option));
        if (!dayOff) throw new Error('scheduleManual.errors.dayOffUnavailable');
        setManualShift(emptyCell, dayOff);
      } else if (cells.some((item) => !item.shiftId && !item.original)) {
        throw new Error('scheduleManual.errors.dayOffUnavailable');
      }
    }
  } catch (error) {
    for (const { cell: target, value } of previous) Object.assign(target, value);
    throw error;
  }
}
export function manualCells(
  employees: ManualEmployee[],
  dates: string[],
  assignments: Assignment[],
  today: string,
) {
  const index = new Map<string, Assignment[]>();
  for (const item of assignments) {
    const key = `${item.employeeId}/${item.date}`;
    index.set(key, [...(index.get(key) || []), item]);
  }
  return employees.flatMap((employee) =>
    dates.map((date): ManualCell => {
      const rows = index.get(`${employee.code}/${date}`) || [];
      const original = rows[0];
      return {
        employee,
        date,
        original,
        shiftId: original?.shiftId || '',
        startTime: original?.startTime || '',
        endTime: original?.endTime || '',
        crossDay: !!original?.crossDay,
        dirty: false,
        blocked:
          date < today ||
          rows.length > 1 ||
          // ManualSave inserts source M with IsLocked=1 (FixedSchedule), and
          // explicitly permits editing status 1/2. Other locked sources stay read only.
          (!!original?.locked &&
            !(
              original.assignmentSource === 'M' &&
              ['1', '2'].includes(String(original.apiStatus).trim())
            )) ||
          !!original?.leaveTypeId ||
          original?.status === 'LEAVE' ||
          (original?.apiStatus != null && !['1', '2'].includes(String(original.apiStatus).trim())),
      };
    }),
  );
}
export function setManualShift(cell: ManualCell, shift: Shift | undefined, start?: string) {
  if (cell.blocked) return;
  if (!shift) {
    if (cell.original) return;
    Object.assign(cell, { shiftId: '', startTime: '', endTime: '', crossDay: false, dirty: false });
    return;
  }
  const flexible = flexibleManualShift(shift);
  const dayOff = manualDayOffShift(shift);
  const startTime = dayOff ? '00:00' : flexible ? start || '' : shift.startTime;
  const endTime = dayOff ? '00:00' : flexible ? eightHourEnd(startTime) : shift.endTime;
  if (!startTime || !endTime) throw new Error('scheduleManual.errors.time');
  const crossDay = dayOff
    ? false
    : flexible
      ? endTime < startTime
      : shift.crossDay || endTime < startTime;
  Object.assign(cell, {
    shiftId: shift.id,
    startTime,
    endTime,
    crossDay,
    dirty:
      !cell.original ||
      cell.original.shiftId !== shift.id ||
      cell.original.startTime !== startTime ||
      cell.original.endTime !== endTime ||
      !!cell.original.crossDay !== crossDay,
  });
}
export function manualPayload(cells: ManualCell[]): ManualAssignmentInput[] {
  return cells
    .filter((cell) => cell.dirty && !cell.blocked && cell.shiftId)
    .map((cell) => {
      if (
        !/^([01]\d|2[0-3]):[0-5]\d$/.test(cell.startTime) ||
        !/^([01]\d|2[0-3]):[0-5]\d$/.test(cell.endTime)
      )
        throw new Error('scheduleManual.errors.time');
      const end = new Date(`${cell.date}T12:00:00Z`);
      if (cell.crossDay || cell.endTime < cell.startTime) end.setUTCDate(end.getUTCDate() + 1);
      return {
        id: cell.original?.id ?? null,
        maNhanVien: cell.employee.code,
        maBoPhan: cell.original?.departmentCode || cell.employee.departmentCode,
        maChucVu: cell.original?.positionCode ?? cell.employee.positionCode,
        maCa: cell.shiftId,
        ngayLamViec: cell.date,
        // This backend stores schedule wall-clock datetime2 values. Its DateTime
        // scalar converts offsets to UTC, so use Z to retain the entered clock,
        // matching splitScheduleDateTime and the backend manual mutation tests.
        thoiGianBatDau: `${cell.date}T${cell.startTime}:00Z`,
        thoiGianKetThuc: `${end.toISOString().slice(0, 10)}T${cell.endTime}:00Z`,
      };
    });
}
