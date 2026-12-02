<script setup lang="ts">
import { getApiErrorMessage } from '@/utils/error-message';
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import AppButton from '@/components/common/AppButton.vue';
import { useConfirm } from '@/composables/useConfirm';
import { useToast } from '@/composables/useToast';
import { useEmployeeDecisionPermission } from '@/composables/useEmployeeDecisionPermission';
import { employeeDecisionService as service } from '@/services/modules/employee-decision.service';
import DecisionPage from './DecisionPage.vue';
import DecisionStatus from './DecisionStatus.vue';
import DecisionChangesTable from './DecisionChangesTable.vue';
const route = useRoute(),
  router = useRouter(),
  confirm = useConfirm(),
  toast = useToast();
const { actor, can } = useEmployeeDecisionPermission();
const queue = computed(() => service.records.value.filter((row) => row.apiStatus === '04'));
const selected = ref(''),
  busy = ref(false),
  error = ref('');
const decision = computed(() => {
  const id = String(route.params.id || selected.value);
  return id ? service.records.value.find((row) => row.id === id) : queue.value[0];
});
watch(
  () => [decision.value?.id, decision.value?.rowVersion],
  async () => {
    const doc = decision.value;
    if (doc && !doc.detailLoaded)
      try {
        await service.get(doc.id);
      } catch (cause) {
        error.value = cause instanceof Error ? cause.message : String(cause);
      }
  },
  { immediate: true },
);
function issue() {
  const doc = decision.value;
  if (!doc || !can(doc, 'issue') || busy.value) return;
  const version = doc.rowVersion!;
  confirm(
    async () => {
      busy.value = true;
      error.value = '';
      try {
        await service.issue(doc.id, version, actor.value);
        toast.success('Đã ban hành quyết định (05).');
      } catch (cause) {
        error.value = cause instanceof Error ? cause.message : 'Không ban hành được quyết định.';
      } finally {
        busy.value = false;
      }
    },
    { message: 'Ban hành quyết định ' + doc.code + ' và chuyển sang trạng thái 05?' },
  );
}
</script>
<template>
  <DecisionPage title="Ban hành Quyết định Nhân sự" screen="Ban hành quyết định">
    <p class="ed-note mb-4">
      Ban hành chuyển trạng thái 04 → 05, ghi nhận người và thời điểm ban hành. Việc áp dụng vào
      công tác/lương và quản lý tệp sẽ triển khai ở phase sau.
    </p>
    <div v-if="error" class="ed-error" role="alert">{{ getApiErrorMessage(error) }}</div>
    <section class="ed-card ed-stack">
      <label class="ed-field" style="max-width: 420px"
        >Quyết định đã duyệt<select v-model="selected" :disabled="!!route.params.id || busy">
          <option value="">Chọn quyết định</option>
          <option v-for="row in queue" :key="row.id" :value="row.id">
            {{ row.code }} — {{ row.title }}
          </option>
        </select></label
      >
      <template v-if="decision"
        ><div class="ed-actions">
          <strong>{{ decision.code }}</strong
          ><DecisionStatus :status="decision.status" />
        </div>
        <h2 class="text-title-md">{{ decision.title }}</h2>
        <DecisionChangesTable v-if="decision.detailLoaded" :changes="decision.changes" />
        <div class="ed-actions">
          <AppButton
            label="Về danh sách"
            severity="secondary"
            @click="router.push({ name: 'decision-list' })"
          /><AppButton
            label="Ban hành quyết định (05)"
            :disabled="busy || !can(decision, 'issue')"
            @click="issue"
          />
        </div>
      </template>
      <p v-else class="ed-empty">Không có quyết định đã duyệt để ban hành.</p>
    </section>
  </DecisionPage>
</template>
