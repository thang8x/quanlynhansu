import { runAttendanceCalculation } from '@/services/modules/attendance-calculation.service';

export { runAttendanceCalculation };
export type { AttendanceCalculationOutput } from '@/services/modules/attendance-calculation.service';

export function calculateMonthlyAttendance(kyChamCongId: string) {
  return runAttendanceCalculation(kyChamCongId, { kind: 'batch' });
}
