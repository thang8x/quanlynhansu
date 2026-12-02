import { expect, it, vi } from 'vitest';
import {
  buildDailyPivot,
  loadPivotRecords,
  pivotDays,
  pivotSymbol,
  shiftFamily,
} from './daily-pivot';
import type { AttendanceDayRow, DailyAttendanceFilter } from './daily-attendance.service';

function row(values: Partial<AttendanceDayRow> = {}): AttendanceDayRow {
  return {
    id: '1',
    kyChamCongId: '42',
    ngayChamCong: '2026-11-02',
    maNhanVien: 'NV01',
    ho: null,
    tenDem: null,
    ten: null,
    maBoPhan: null,
    tenBoPhan: null,
    maChucVu: null,
    tenChucVu: null,
    bangPhanCaId: null,
    toanCa: null,
    maLoaiNghiPhep: null,
    maCa: null,
    tenCa: null,
    kyHieuCa: null,
    loaiHinhLamViec: null,
    gioBatDau: null,
    gioKetThuc: null,
    ngayGioVaoThucTe: null,
    ngayGioRaThucTe: null,
    soLanQuet: 0,
    soPhutLamViec: null,
    soPhutVaoTre: null,
    soPhutVeSom: null,
    trangThaiCong: 'NORMAL',
    locked: false,
    ...values,
  };
}

it('recognizes shift colors from the first letter of the full shift code', () => {
  expect([' M01 ', 'a2', 'N3', 'D01', 'X1', ''].map(shiftFamily)).toEqual([
    'M',
    'A',
    'N',
    'D',
    '',
    '',
  ]);
});

it('uses the actual month length and marks Saturdays and Sundays', () => {
  expect(pivotDays('2024-02')).toHaveLength(29);
  const days = pivotDays('2026-11');
  expect(days[0]).toMatchObject({ day: 1, weekday: 'CN', weekend: true });
  expect(days[1]).toMatchObject({ day: 2, weekday: 'T2', weekend: false });
  expect(days[6]).toMatchObject({ day: 7, weekday: 'T7', weekend: true });
});

it('distinguishes leave, normal, abnormal, missing data and weekend log', () => {
  expect(pivotSymbol(undefined, true)).toBeUndefined();
  expect(pivotSymbol([row()], false)).toBe('1');
  expect(pivotSymbol([row({ trangThaiCong: 'HALF_WORK' })], false)).toBe('?');
  for (const status of ['LEAVE_VACATION', 'LEAVE_NORMAL', 'LEAVE_ABNORMAL', 'LEAVE_UNPAID']) {
    expect(pivotSymbol([row({ trangThaiCong: status })], true)).toBe('0');
  }
  expect(pivotSymbol([row({ trangThaiCong: 'LEAVE_NORMAL', soLanQuet: 1 })], true)).toBe('+');
  expect(
    pivotSymbol(
      [row({ trangThaiCong: 'CHECK_YOUR_LOG_WORK', ngayGioRaThucTe: '2026-11-07T16:00:00' })],
      true,
    ),
  ).toBe('+');
});

it('applies holiday and weekend rules by work type and counts up to 240 minutes as half a shift', () => {
  const administrative = row({ loaiHinhLamViec: 1 });
  expect(pivotSymbol([administrative], false, true)).toBe('OFF');
  expect(pivotSymbol(undefined, true, false, administrative)).toBe('OFF');
  expect(pivotSymbol([{ ...administrative, soLanQuet: 2, soPhutLamViec: 120 }], true)).toBe('+');
  const shift = row({ loaiHinhLamViec: 'C', soLanQuet: 2 });
  expect(pivotSymbol([shift], false, true)).toBe('1');
  expect(pivotSymbol([{ ...shift, soPhutLamViec: 240 }], false, true)).toBe('0.5');
  expect(pivotSymbol([shift], true)).toBe('1');
  expect(
    pivotSymbol([{ ...shift, maLoaiNghiPhep: 'NP', trangThaiCong: 'LEAVE_NORMAL' }], false, true),
  ).toBe('PH');
  expect(pivotSymbol([{ ...shift, soPhutLamViec: 240 }], false)).toBe('0.5');
  expect(pivotSymbol([{ ...shift, soPhutLamViec: 241 }], false)).toBe('1');
});

it('combines dates and multiple shifts for each employee across API pages', async () => {
  const first = row();
  const second = row({ id: '2', trangThaiCong: 'ATTENDANCE_ABNORMAL' });
  const third = row({ id: '3', ngayChamCong: '2026-11-04' });
  const other = row({ id: '4', maNhanVien: 'NV02' });
  const read = vi
    .fn()
    .mockResolvedValueOnce({ pageIndex: 1, totalPages: 2, items: [first] })
    .mockResolvedValueOnce({ pageIndex: 2, totalPages: 2, items: [second, third, other] });
  const filter: DailyAttendanceFilter = {
    periodId: '42',
    fromDate: '2026-11-01',
    toDate: '2026-11-30',
    status: '',
    department: '',
  };
  const signal = new AbortController().signal;
  const rows = await loadPivotRecords(read, filter, signal);
  const grouped = buildDailyPivot(rows, pivotDays('2026-11'));
  expect(read).toHaveBeenNthCalledWith(2, filter, 2, 100, signal);
  expect(grouped).toHaveLength(2);
  expect(grouped[0].cells.get('2026-11-02')).toEqual([first, second]);
  expect(pivotSymbol(grouped[0].cells.get('2026-11-02'), false)).toBe('?');
  expect(grouped[0].cells.get('2026-11-04')).toEqual([third]);
});
