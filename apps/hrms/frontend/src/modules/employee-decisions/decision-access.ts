import type { DecisionRole } from '@/types/employee-decision';
export function canEmployeeDecisionModule(role: string | null, action = 'view') {
  if (!role) return false;
  const hr = ['Admin', 'HR Manager', 'HR Staff'].includes(role);
  if (action === 'view') return hr || role === 'Owner' || role === 'HOD';
  if (action === 'simulate') return role === 'Admin';
  if (['create', 'edit', 'submit', 'issue', 'copy', 'delete'].includes(action)) return hr;
  if (['approve', 'return', 'reject'].includes(action))
    return ['Admin', 'Owner', 'HR Manager', 'HOD'].includes(role);
  return false;
}
export const decisionRoles: DecisionRole[] = ['Admin', 'HR Staff', 'HR Manager', 'HOD', 'Owner'];
