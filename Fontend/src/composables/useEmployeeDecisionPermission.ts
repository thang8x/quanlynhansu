import { computed, ref } from 'vue';
import { useAuth } from './useAuth';
import { usePermission } from './usePermission';
import type {
  DecisionActor,
  DecisionAction,
  DecisionRole,
  EmployeeDecision,
} from '@/types/employee-decision';
import { canDecisionAction } from '@/modules/employee-decisions/decision-domain';
const simulation = ref<DecisionRole>('Admin'),
  department = ref('Lễ tân');
export function useEmployeeDecisionPermission() {
  const auth = useAuth(),
    permission = usePermission();
  const canSimulate = computed(() => false);
  const actor = computed<DecisionActor>(() => ({
    id: auth.userName || auth.maNhanVien || '',
    name:
      canSimulate.value && simulation.value !== 'Admin'
        ? 'Mô phỏng ' + simulation.value
        : auth.userName || 'Người dùng prototype',
    role: (canSimulate.value ? simulation.value : auth.role) || 'Staff',
    department: canSimulate.value && simulation.value === 'HOD' ? department.value : undefined,
  }));
  const canCreate = computed(
    () =>
      permission.can('employee-decisions', 'create') &&
      ['Admin', 'HR Manager', 'HR Staff'].includes(actor.value.role),
  );
  const can = (decision: EmployeeDecision, action: DecisionAction) =>
    permission.can('employee-decisions', action) &&
    canDecisionAction(decision, action, actor.value);
  return { actor, can, canCreate, canSimulate, simulation, department };
}
