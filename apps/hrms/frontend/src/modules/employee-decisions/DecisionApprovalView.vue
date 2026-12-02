<script setup lang="ts">
import { getApiErrorMessage } from '@/utils/error-message';
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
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
const selected = ref(String(route.query.id || '')),
  busy = ref(false),
  error = ref('');
const queue = computed(() => service.records.value.filter((row) => row.apiStatus === '02'));
const decision = computed(() =>
  selected.value ? service.records.value.find((row) => row.id === selected.value) : queue.value[0],
);
watch(
  () => route.query.id,
  (id) => {
    selected.value = String(id || '');
    error.value = '';
  },
);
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
function action(type: 'approve' | 'return') {
  const doc = decision.value;
  if (!doc || !can(doc, type) || busy.value) return;
  const version = doc.rowVersion!;
  confirm(
    async () => {
      busy.value = true;
      error.value = '';
      try {
        await service.transition(doc.id, version, type, actor.value);
        toast.success(
          type === 'approve'
            ? 'Đã duyệt quyết định (04).'
            : 'Đã chuyển sang Điều chỉnh quyết định (03).',
        );
      } catch (cause) {
        error.value = cause instanceof Error ? cause.message : 'Không cập nhật được trạng thái.';
      } finally {
        busy.value = false;
      }
    },
    {
      message:
        (type === 'approve' ? 'Duyệt quyết định ' : 'Yêu cầu điều chỉnh quyết định ') +
        doc.code +
        '?',
    },
  );
}
</script>
<template>
  <DecisionPage title="Phê duyệt Quyết định Nhân sự" screen="Phê duyệt quyết định">
    <p class="ed-note mb-4">
      Phase hiện tại cập nhật trạng thái quyết định; quy trình phê duyệt nhiều cấp sẽ triển khai
      sau.
    </p>
    <div v-if="error" class="ed-error" role="alert">{{ getApiErrorMessage(error) }}</div>
    <div class="grid grid-cols-2 gap-4 items-start">
      <section class="ed-card">
        <h2 class="text-title-md mb-4">Chờ phê duyệt — 02 ({{ queue.length }})</h2>
        <DataTable :value="queue" data-key="id" :loading="service.loading.value">
          <Column header="Số quyết định"
            ><template #body="{ data }"
              ><button class="ed-link" @click="selected = data.id">
                {{ data.code }}
              </button></template
            ></Column
          >
          <Column field="title" header="Tiêu đề" /><Column
            field="employeeCount"
            header="Số nhân viên"
          />
          <template #empty>Không có quyết định chờ phê duyệt.</template>
        </DataTable>
      </section>
      <section v-if="decision" class="ed-card ed-stack">
        <div class="ed-actions">
          <strong>{{ decision.code }}</strong
          ><DecisionStatus :status="decision.status" />
        </div>
        <h2 class="text-title-md">{{ decision.title }}</h2>
        <p>Ngày hiệu lực: {{ decision.effectiveDate }}</p>
        <DecisionChangesTable v-if="decision.detailLoaded" :changes="decision.changes" />
        <div class="ed-actions">
          <AppButton
            label="Yêu cầu điều chỉnh (03)"
            severity="secondary"
            :disabled="busy || !can(decision, 'return')"
            @click="action('return')"
          />
          <AppButton
            label="Duyệt quyết định (04)"
            :disabled="busy || !can(decision, 'approve')"
            @click="action('approve')"
          />
          <AppButton
            label="Xem chi tiết"
            text
            @click="router.push({ name: 'decision-detail', params: { id: decision.id } })"
          />
        </div>
      </section>
    </div>
  </DecisionPage>
</template>
