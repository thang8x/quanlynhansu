import { monthDates } from '@/modules/monthly-attendance/monthly.utils';
import type { AttendanceDayRow, DailyAttendanceFilter } from './daily-attendance.service';

const weekdays = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
export function pivotDays(month: string) {
  const [year, number] = month.split('-').map(Number);
  return monthDates(year, number).map((date) => {
    const weekday = weekdays[new Date(date + 'T12:00:00Z').getUTCDay()];
    return {
      date,
      day: Number(date.slice(-2)),
      weekday,
      weekend: weekday === 'T7' || weekday === 'CN',
    };
  });
}

export function buildDailyPivot(rows: AttendanceDayRow[], days: ReturnType<typeof pivotDays>) {
  const dates = new Set(days.map((day) => day.date));
  const grouped = new Map<
    string,
    { key: string; person: AttendanceDayRow; cells: Map<string, AttendanceDayRow[]> }
  >();
  for (const row of rows) {
    const date = row.ngayChamCong?.slice(0, 10);
    if (!date || !dates.has(date)) continue;
    const key = row.maNhanVien ? 'employee:' + row.maNhanVien : 'record:' + row.id;
    let employee = grouped.get(key);
    if (!employee) {
      employee = { key, person: row, cells: new Map() };
      grouped.set(key, employee);
    }
    const cell = employee.cells.get(date) ?? [];
    cell.push(row);
    employee.cells.set(date, cell);
  }
  return [...grouped.values()].sort((a, b) =>
    (a.person.maNhanVien || '').localeCompare(b.person.maNhanVien || '', 'vi', { numeric: true }),
  );
}

export const shiftLabels: Record<string, string> = {
  A: 'Ca chiều',
  M: 'Ca sáng',
  N: 'Ca đêm',
  D: 'Ca hành chính',
};
export const workType = (row?: AttendanceDayRow) =>
  String(row?.loaiHinhLamViec ?? '')
    .trim()
    .toUpperCase();
export const shiftCode = (row?: AttendanceDayRow) => row?.kyHieuCa?.trim().toUpperCase() ?? '';
export function shiftFamily(code: string) {
  const prefix = code.trim().charAt(0).toUpperCase();
  return Object.hasOwn(shiftLabels, prefix) ? prefix : '';
}
export const hasAttendanceLog = (row: AttendanceDayRow) =>
  (row.soLanQuet ?? 0) > 0 || Boolean(row.ngayGioVaoThucTe || row.ngayGioRaThucTe);

export const pivotSymbols = {
  '+': 'Có log ngày lễ hoặc cuối tuần',
  OFF: 'Nghỉ ngày lễ hoặc cuối tuần',
  PH: 'Ngày lễ có ghi nhận nghỉ phép',
  '0.5': 'Làm nửa ca',
  '?': 'Cần kiểm tra',
  '1': 'Log bình thường',
  '0': 'Ngày nghỉ',
} as const;

export function pivotSymbol(
  rows: AttendanceDayRow[] | undefined,
  weekend: boolean,
  holiday = false,
  employee?: AttendanceDayRow,
): keyof typeof pivotSymbols | undefined {
  const type = rows?.map(workType).find(Boolean) || workType(employee);
  if (type === '1' && (weekend || holiday)) return rows?.some(hasAttendanceLog) ? '+' : 'OFF';
  if (!rows?.length) return;
  if (type === 'C' && holiday && rows.some((row) => row.maLoaiNghiPhep != null)) return 'PH';
  if (!type && weekend && rows.some(hasAttendanceLog)) return '+';
  const isLeave = (row: AttendanceDayRow) => /^LEAVE(?:_|$)/.test(row.trangThaiCong ?? '');
  if (rows.every(isLeave)) return '0';
  const minutes = rows.reduce((sum, row) => sum + (row.soPhutLamViec ?? 0), 0);
  if (minutes > 0 && minutes <= 240) return '0.5';
  if (rows.every((row) => isLeave(row) || row.trangThaiCong === 'NORMAL')) return '1';
  return '?';
}

export async function loadPivotRecords(
  readPage: (
    filter: DailyAttendanceFilter,
    index: number,
    size: number,
    signal: AbortSignal,
  ) => Promise<{ items: AttendanceDayRow[]; totalPages: number; pageIndex: number }>,
  filter: DailyAttendanceFilter,
  signal: AbortSignal,
) {
  const rows = new Map<string, AttendanceDayRow>();
  for (let index = 1, total = 1; index <= total; index++) {
    signal.throwIfAborted();
    const result = await readPage(filter, index, 100, signal);
    signal.throwIfAborted();
    if (index !== result.pageIndex && result.items.length)
      throw new Error('Máy chủ trả về trang công ngày không đúng yêu cầu.');
    for (const row of result.items) rows.set(String(row.id), row);
    total = result.totalPages;
  }
  return [...rows.values()];
}
