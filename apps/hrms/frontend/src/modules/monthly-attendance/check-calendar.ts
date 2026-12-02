import type { AttendanceCheckDetail } from '@/modules/attendance-reconciliation/phase-one.service';

export function checkCodeTone(code: string) {
  const prefix = code[0]?.toUpperCase();
  if (prefix === 'E') return 'error';
  if (prefix === 'W') return 'warning';
  return code === 'N' ? 'normal' : 'neutral';
}

export function checkIssueCodes(row: AttendanceCheckDetail) {
  const codes = [row.maLoi?.trim(), row.maCanhBao?.trim()];
  return [
    ...new Set(
      codes.filter((code): code is string => {
        if (!code) return false;
        const tone = checkCodeTone(code);
        return tone === 'error' || tone === 'warning';
      }),
    ),
  ];
}

export type CheckIssueTone = 'error' | 'warning';
type CheckTableKind = 'normal' | CheckIssueTone;

interface CheckDay {
  date: string;
  codes: string[];
  details: AttendanceCheckDetail[];
}

interface CheckEmployee {
  key: string;
  person: AttendanceCheckDetail;
  days: Map<string, CheckDay>;
}

export function buildCheckTables(rows: AttendanceCheckDetail[], selectedCode = '') {
  const tables = {
    normal: new Map<string, CheckEmployee>(),
    error: new Map<string, CheckEmployee>(),
    warning: new Map<string, CheckEmployee>(),
  };

  function add(kind: CheckTableKind, row: AttendanceCheckDetail, codes: string[]) {
    const key = row.maNhanVien || 'record:' + row.kiemTraKyCongDetailId;
    const table = tables[kind];
    let employee = table.get(key);
    if (!employee) {
      employee = { key, person: row, days: new Map() };
      table.set(key, employee);
    }
    const date = row.ngayChamCong?.slice(0, 10) || '';
    let day = employee.days.get(date);
    if (!day) {
      day = { date, codes: [], details: [] };
      employee.days.set(date, day);
    }
    for (const code of codes) {
      if (!day.codes.includes(code)) day.codes.push(code);
    }
    if (kind !== 'normal') day.details.push(row);
  }

  for (const row of rows) {
    if (row.congDat === true || row.congDat === 1) add('normal', row, ['N']);
    const issues = checkIssueCodes(row).filter((code) => !selectedCode || code === selectedCode);
    for (const tone of ['error', 'warning'] as const) {
      const codes = issues.filter((code) => checkCodeTone(code) === tone);
      if (codes.length) add(tone, row, codes);
    }
  }

  const sorted = (table: Map<string, CheckEmployee>) =>
    [...table.values()].sort(
      (a, b) =>
        a.person.hoTen?.localeCompare(b.person.hoTen || '', 'vi') || a.key.localeCompare(b.key),
    );
  return {
    normal: sorted(tables.normal),
    error: sorted(tables.error),
    warning: sorted(tables.warning),
  };
}

export function getIssueDetails(
  rows: AttendanceCheckDetail[],
  { employee, date, code }: { employee: AttendanceCheckDetail; date: string; code: string },
) {
  const groups = new Map<string, { row: AttendanceCheckDetail; copies: number }>();
  for (const row of rows) {
    const sameEmployee = employee.maNhanVien
      ? row.maNhanVien === employee.maNhanVien
      : row.kiemTraKyCongDetailId === employee.kiemTraKyCongDetailId;
    if (
      !sameEmployee ||
      (row.ngayChamCong?.slice(0, 10) || '') !== date ||
      !checkIssueCodes(row).includes(code)
    )
      continue;

    // Group records that show the same facts for the selected issue.
    const key = JSON.stringify([
      row.maCa?.trim(),
      row.noiDungQuyTac?.trim(),
      row.congDat == null ? null : Boolean(row.congDat),
      row.soPhutTre,
      row.soPhutVeSom,
      ...[row.boSungCa, row.boSungCong, row.boSungTangCa, row.coBiTruLuong, row.chanChotCong].map(
        (value) => (value == null ? null : Boolean(value)),
      ),
    ]);
    const group = groups.get(key);
    if (group) group.copies += 1;
    else groups.set(key, { row, copies: 1 });
  }
  return [...groups.values()];
}
