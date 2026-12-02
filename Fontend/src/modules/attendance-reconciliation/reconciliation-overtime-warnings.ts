import type { AttendanceCheckDetail } from './phase-one.service';

export function hasOvertimeWarning(row?: Pick<AttendanceCheckDetail, 'maCanhBao' | 'maLoi'>) {
  return !!row?.maCanhBao?.trim() || /^W\d+$/i.test(row?.maLoi?.trim() || '');
}

export function overtimeNeedsConfirmation(codes: string[]) {
  return codes.some((code) => ['W1', 'W3', 'W4'].includes(code));
}
