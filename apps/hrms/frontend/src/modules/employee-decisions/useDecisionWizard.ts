import { computed, ref, watch, onBeforeUnmount } from 'vue';
import { onBeforeRouteLeave, useRoute, useRouter } from 'vue-router';
import { useConfirm } from '@/composables/useConfirm';
import { useToast } from '@/composables/useToast';
import { useEmployeeDecisionPermission } from '@/composables/useEmployeeDecisionPermission';
import { employeeDecisionService as service } from '@/services/modules/employee-decision.service';
import type { DecisionEmployee, EmployeeDecision } from '@/types/employee-decision';
import { clone, validateDecision } from './decision-domain';
export function useDecisionWizard() {
  const route = useRoute(),
    router = useRouter(),
    confirm = useConfirm(),
    toast = useToast();
  const permission = useEmployeeDecisionPermission();
  const draft = ref<EmployeeDecision | null>(null),
    errors = ref<string[]>([]),
    step = ref(1),
    activeEmployee = ref('');
  const loading = ref(false),
    saving = ref(false);
  let loadSequence = 0;
  let baseline = '';
  async function load() {
    const request = ++loadSequence;
    loading.value = true;
    try {
      const id = String(route.params.id || '');
      step.value = Math.min(6, Math.max(1, Number(route.query.step) || 1));
      if (id) {
        const cached = service.records.value.find((row) => row.id === id && row.detailLoaded);
        draft.value = cached ? clone(cached) : null;
        baseline = JSON.stringify(draft.value);
        activeEmployee.value = draft.value?.changes[0]?.employeeId || '';
      }
      const value = id ? await service.get(id) : service.newDraft(permission.actor.value);
      if (request !== loadSequence) return;
      if (!value) throw new Error('Không tìm thấy quyết định.');
      if (!id) {
        value.types = [];
        value.departments = [];
        value.employeeState = '';
      }
      draft.value = value;
      baseline = JSON.stringify(value);
      activeEmployee.value = value.changes[0]?.employeeId || '';
      step.value = Math.min(6, Math.max(1, Number(route.query.step) || 1));
      errors.value = [];
    } catch (error) {
      if (request === loadSequence)
        errors.value = [error instanceof Error ? error.message : 'Không thể mở quyết định.'];
    } finally {
      if (request === loadSequence) loading.value = false;
    }
  }
  watch(
    () => route.params.id,
    () => {
      void load();
    },
    { immediate: true },
  );
  onBeforeUnmount(() => {
    ++loadSequence;
  });
  watch(permission.canCreate, (allowed) => {
    if (allowed && !draft.value && !route.params.id) load();
  });
  const editable = computed(
    () =>
      !loading.value &&
      !saving.value &&
      !!draft.value &&
      (draft.value.id ? permission.can(draft.value, 'edit') : permission.canCreate.value),
  );
  const dirty = computed(() => !!draft.value && JSON.stringify(draft.value) !== baseline);
  const activeChange = computed(() =>
    draft.value?.changes.find((row) => row.employeeId === activeEmployee.value),
  );
  function go(target: number) {
    if (!draft.value) return;
    if (target > step.value) {
      errors.value = validateDecision(draft.value, target - 1);
      if (errors.value.length) return;
    }
    step.value = Math.min(6, Math.max(1, target));
    errors.value = [];
  }
  function select(id: string, selected: boolean, employee?: DecisionEmployee) {
    if (!draft.value || !editable.value) return;
    if (selected && !draft.value.changes.some((row) => row.employeeId === id))
      draft.value.changes.push({
        employeeId: id,
        sourceType:
          draft.value.selectionMethod || (draft.value.scope === 'departments' ? 'B' : 'N'),
        ...(employee ? { employee: clone(employee) } : {}),
        before: clone(employee?.snapshot || service.employeeSnapshot(id)),
        after: clone(employee?.snapshot || service.employeeSnapshot(id)),
        effectiveDate: draft.value.effectiveDate,
      });
    if (!selected) draft.value.changes = draft.value.changes.filter((row) => row.employeeId !== id);
    if (!draft.value.changes.some((row) => row.employeeId === activeEmployee.value))
      activeEmployee.value = draft.value.changes[0]?.employeeId || '';
  }
  async function save(navigate = true) {
    if (!draft.value || !editable.value) return null;
    saving.value = true;
    try {
      const fresh = !draft.value.id;
      const saved = await service.saveDraft(draft.value, permission.actor.value);
      draft.value = saved;
      baseline = JSON.stringify(saved);
      errors.value = [];
      toast.success('Đã lưu quyết định.');
      if (fresh && navigate)
        router.replace({
          name: 'decision-edit',
          params: { id: saved.id },
          query: { step: String(step.value) },
        });
      return saved;
    } catch (error) {
      errors.value = [error instanceof Error ? error.message : 'Không thể lưu bản nháp.'];
      return null;
    } finally {
      saving.value = false;
    }
  }
  function submit() {
    if (!draft.value || !editable.value) return;
    errors.value = validateDecision(draft.value);
    if (errors.value.length) return;
    confirm(
      async () => {
        const saved = await save(false);
        if (!saved) return;
        try {
          saving.value = true;
          const next = await service.transition(
            saved.id,
            saved.rowVersion!,
            'submit',
            permission.actor.value,
          );
          draft.value = clone(next);
          baseline = JSON.stringify(next);
          toast.success('Đã chuyển quyết định sang Chờ phê duyệt (02).');
          router.push({ name: 'decision-detail', params: { id: next.id } });
        } catch (error) {
          toast.error(error);
        } finally {
          saving.value = false;
        }
      },
      { message: 'Chuyển quyết định này sang Chờ phê duyệt (02)?' },
    );
  }
  onBeforeRouteLeave(() => {
    if (!dirty.value) return true;
    return new Promise<boolean>((resolve) =>
      confirm(() => resolve(true), {
        message: 'Bản nháp có thay đổi chưa lưu. Rời màn hình?',
        reject: () => resolve(false),
      }),
    );
  });
  return {
    ...permission,
    draft,
    loading,
    saving,
    errors,
    step,
    activeEmployee,
    activeChange,
    editable,
    go,
    select,
    save,
    submit,
  };
}
