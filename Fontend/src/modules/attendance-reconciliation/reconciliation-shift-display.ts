import type { Shift } from '@/types/schedule';

export type ReconciliationShift = Pick<Shift, 'code' | 'scheduleType'>;

const dayOff = /^(DO(?:0+)?|OFF)$/i;

function shiftInfo(code: string | null, shifts: ReadonlyMap<string, ReconciliationShift>) {
  const value = code?.trim();
  if (!value) return undefined;
  const key = value.toUpperCase();
  const shift = shifts.get(key);
  const symbol = shift?.code.trim() || value;
  return {
    symbol,
    off: dayOff.test(key) || dayOff.test(symbol),
    administrative: shift ? shift.scheduleType === 'ADMINISTRATIVE' : key === 'HC',
  };
}

export function reconciliationShiftSymbol(
  code: string | null,
  weekend: boolean,
  shifts: ReadonlyMap<string, ReconciliationShift>,
) {
  const shift = shiftInfo(code, shifts);
  if (!shift) return '';
  return shift.off || (weekend && shift.administrative) ? 'OFF' : shift.symbol;
}

export function reconciliationAdministrativeEmployees(
  rows: readonly { maNhanVien: string; maCa: string | null }[],
  shifts: ReadonlyMap<string, ReconciliationShift>,
) {
  const administrative = new Set<string>();
  const other = new Set<string>();
  for (const row of rows) {
    const shift = shiftInfo(row.maCa, shifts);
    if (!shift || shift.off) continue;
    (shift.administrative ? administrative : other).add(row.maNhanVien);
  }
  for (const employee of other) administrative.delete(employee);
  return administrative;
}
