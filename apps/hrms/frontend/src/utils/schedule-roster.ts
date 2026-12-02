import type { Assignment } from '@/types/schedule';

export interface ScheduleRosterEmployee {
  code: string;
  name: string;
  department: string;
  departmentCode?: string;
}

/** Fully scheduled employees must not disappear when the missing-schedule API excludes them. */
export function withAssignedEmployees(
  employees: ScheduleRosterEmployee[],
  assignments: Assignment[],
  departmentCode?: string,
) {
  const result = new Map(employees.map((employee) => [employee.code, { ...employee }]));
  for (const assignment of assignments) {
    if (departmentCode && assignment.departmentCode !== departmentCode) continue;
    if (!result.has(assignment.employeeId))
      result.set(assignment.employeeId, {
        code: assignment.employeeId,
        name: assignment.employeeName || assignment.employeeId,
        department: assignment.departmentName || '',
        departmentCode: assignment.departmentCode || '',
      });
  }
  return [...result.values()];
}
