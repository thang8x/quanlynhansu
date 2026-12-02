<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import AppDataTable from '@/components/common/AppDataTable.vue';
import AppButton from '@/components/common/AppButton.vue';
import type { HrRecord } from '@/types/common';
const props = defineProps<{
  rows: Record<string, string | number>[];
  columns: string[];
  labels: Record<string, string>;
  formatters?: Record<string, (value: string | number) => string>;
  statusLabels?: Record<string, string>;
  interactive?: boolean;
}>();
const emit = defineEmits<{ view: [Record<string, string | number>] }>();
const page = ref(1),
  pageSize = ref(10);
const sortField = ref(''),
  sortOrder = ref(1);
watch(
  () => props.rows,
  () => {
    page.value = 1;
  },
);
const sorted = computed(() =>
  [...props.rows].sort((a, b) => {
    if (!sortField.value) return 0;
    const first = a[sortField.value],
      second = b[sortField.value];
    return (
      sortOrder.value *
      (typeof first === 'number' && typeof second === 'number'
        ? first - second
        : String(first ?? '').localeCompare(String(second ?? ''), 'vi'))
    );
  }),
);
const displayed = computed(
  () =>
    sorted.value
      .slice((page.value - 1) * pageSize.value, page.value * pageSize.value)
      .map((row, index) => ({
        id: String(row.id ?? index),
        status: '',
        name: '',
        code: '',
        ...row,
      })) as HrRecord[],
);
function paginate(event: { page: number; rows: number }) {
  page.value = event.page + 1;
  pageSize.value = event.rows;
}
function sort(event: { sortField?: string; sortOrder?: number | null }) {
  sortField.value = event.sortField || '';
  sortOrder.value = event.sortOrder || 1;
  page.value = 1;
}
</script>
<template>
  <div class="pb-data-table">
    <AppDataTable
      :rows="displayed"
      :columns="columns"
      :column-labels="labels"
      :formatters="formatters"
      :status-labels="statusLabels"
      :total="rows.length"
      :page="page"
      :page-size="pageSize"
      :loading="false"
      error=""
      @page="paginate"
      @sort="sort"
      @view="interactive && emit('view', $event)"
      @reset="page = 1"
    >
      <template #actions="{ row }">
        <slot name="actions" :row="row">
          <AppButton
            v-if="interactive"
            label="Xem"
            icon="pi pi-arrow-up-right"
            text
            @click="emit('view', row)"
          />
          <span v-else class="pb-muted">—</span>
        </slot>
      </template>
    </AppDataTable>
  </div>
</template>
