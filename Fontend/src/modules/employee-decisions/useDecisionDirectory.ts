import { computed, onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue';
import {
  decisionDirectoryService as api,
  type DecisionDirectoryOption,
} from '@/services/modules/decision-directory.service';
import type { EmployeeDecision, DecisionEmployee } from '@/types/employee-decision';
export function useDecisionDirectory(
  draft: Ref<EmployeeDecision | null>,
  targetDepartment: () => string,
  canEdit: () => boolean = () => true,
) {
  const departments = ref<DecisionDirectoryOption[]>([]),
    positions = ref<DecisionDirectoryOption[]>([]);
  const employees = ref<DecisionEmployee[]>([]),
    targetPositions = ref<DecisionDirectoryOption[]>([]);
  const loading = ref(false),
    error = ref(''),
    targetLoading = ref(false),
    targetError = ref('');
  let sequence = 0,
    targetSequence = 0,
    ready = false;
  const departmentNames = computed(() => [...new Set(departments.value.map((row) => row.name))]);
  const positionNames = computed(() => [...new Set(positions.value.map((row) => row.name))]);
  const targetPositionNames = computed(() => [
    ...new Set(targetPositions.value.map((row) => row.name)),
  ]);
  async function loadScope() {
    const request = ++sequence;
    loading.value = true;
    error.value = '';
    positions.value = [];
    employees.value = [];
    const doc = draft.value;
    const selected =
      doc?.scope === 'hotel' || doc?.scope === 'employees'
        ? [null]
        : departments.value
            .filter((row) => doc?.departments.includes(row.name))
            .map((row) => row.code);
    try {
      const results = await Promise.all(
        selected.map(async (code) => ({
          positions: await api.positions(code),
          employees: await api.employees(code),
        })),
      );
      if (request !== sequence) return;
      positions.value = [
        ...new Map(results.flatMap((row) => row.positions).map((row) => [row.code, row])).values(),
      ];
      employees.value = [
        ...new Map(results.flatMap((row) => row.employees).map((row) => [row.id, row])).values(),
      ];
      if (draft.value && canEdit())
        draft.value.positions = draft.value.positions.filter((name) =>
          positionNames.value.includes(name),
        );
    } catch (cause) {
      if (request === sequence)
        error.value =
          cause instanceof Error ? cause.message : 'Không tải được nhân sự theo bộ phận.';
    } finally {
      if (request === sequence) loading.value = false;
    }
  }
  async function loadTarget() {
    const request = ++targetSequence;
    const name = targetDepartment();
    targetPositions.value = [];
    targetError.value = '';
    const codes = departments.value.filter((row) => row.name === name).map((row) => row.code);
    targetLoading.value = codes.length > 0;
    try {
      const result = await Promise.all(codes.map((code) => api.positions(code)));
      if (request === targetSequence)
        targetPositions.value = [...new Map(result.flat().map((row) => [row.code, row])).values()];
    } catch (cause) {
      if (request === targetSequence)
        targetError.value = cause instanceof Error ? cause.message : 'Không tải được chức danh.';
    } finally {
      if (request === targetSequence) targetLoading.value = false;
    }
  }
  async function refresh() {
    const request = ++sequence;
    loading.value = true;
    error.value = '';
    ready = false;
    ++targetSequence;
    targetPositions.value = [];
    targetError.value = '';
    targetLoading.value = false;
    try {
      const rows = await api.departments();
      if (request !== sequence) return;
      departments.value = rows;
      ready = true;
      await Promise.all([loadScope(), loadTarget()]);
    } catch (cause) {
      if (request === sequence) {
        departments.value = [];
        positions.value = [];
        employees.value = [];
        error.value = cause instanceof Error ? cause.message : 'Không tải được bộ phận.';
        loading.value = false;
      }
    }
  }
  watch(
    () => JSON.stringify([draft.value?.scope, draft.value?.departments]),
    () => {
      if (ready) void loadScope();
    },
  );
  watch(targetDepartment, () => {
    if (ready) void loadTarget();
  });
  onMounted(refresh);
  function dispose() {
    ++sequence;
    ++targetSequence;
    ready = false;
  }
  onBeforeUnmount(dispose);
  return {
    departments,
    departmentNames,
    positionNames,
    targetPositionNames,
    employees,
    loading,
    error,
    targetLoading,
    targetError,
    refresh,
    loadScope,
    loadTarget,
    dispose,
  };
}
