import { computed, onBeforeUnmount, onMounted, ref, type Ref } from 'vue';
import {
  decisionDirectoryService,
  type DecisionDirectoryOption,
} from '@/services/modules/decision-directory.service';
import type { EmployeeDecision } from '@/types/employee-decision';
export function useDecisionTypes(draft: Ref<EmployeeDecision | null>, editable: () => boolean) {
  const options = ref<DecisionDirectoryOption[]>([]),
    loading = ref(false),
    error = ref('');
  let sequence = 0;
  const selectedCode = computed({
    get() {
      const doc = draft.value;
      if (!doc || doc.types.length !== 1) return '';
      if (doc.typeCode !== undefined)
        return options.value.some((row) => row.code === doc.typeCode) ? doc.typeCode : '';
      // Legacy drafts store only a label. Resolve it only when the current catalog has one exact match.
      const matches = options.value.filter((row) => row.name === doc.types[0]);
      return matches.length === 1 ? matches[0].code : '';
    },
    set(code: string) {
      if (!draft.value || !editable()) return;
      const item = options.value.find((row) => row.code === code);
      if (!item) return;
      draft.value.typeCode = item.code;
      draft.value.types = [item.name];
    },
  });
  const available = computed(() => !loading.value && !error.value && options.value.length > 0);
  function commitSelection(): string {
    if (loading.value) return 'Đang tải loại quyết định. Vui lòng chờ.';
    if (error.value) return 'Chưa tải được loại quyết định. Vui lòng tải lại danh mục.';
    const item = options.value.find((row) => row.code === selectedCode.value);
    if (!item) return 'Chọn một loại quyết định thuộc danh mục 09.';
    if (!draft.value || !editable()) return 'Không thể sửa quyết định hiện tại.';
    draft.value.typeCode = item.code;
    draft.value.types = [item.name];
    return '';
  }
  async function refresh() {
    const request = ++sequence;
    loading.value = true;
    error.value = '';
    options.value = [];
    try {
      const rows = await decisionDirectoryService.decisionTypes();
      if (request === sequence) options.value = rows;
    } catch (cause) {
      if (request === sequence)
        error.value = cause instanceof Error ? cause.message : 'Không tải được loại quyết định.';
    } finally {
      if (request === sequence) loading.value = false;
    }
  }
  function dispose() {
    ++sequence;
  }
  onMounted(refresh);
  onBeforeUnmount(dispose);
  return { options, selectedCode, loading, error, available, commitSelection, refresh, dispose };
}
