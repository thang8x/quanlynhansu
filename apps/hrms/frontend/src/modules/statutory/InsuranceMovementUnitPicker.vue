<script setup lang="ts">
import { computed, ref } from 'vue';
import Dialog from 'primevue/dialog';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import AppButton from '@/components/common/AppButton.vue';
import AppInput from '@/components/common/AppInput.vue';
import type { InsuranceUnit } from './insurance-units';

const props = defineProps<{
  items: InsuranceUnit[];
  selectedId: number | null;
  loading: boolean;
  error: string;
}>();
const emit = defineEmits<{ close: []; select: [unit: InsuranceUnit]; retry: [] }>();
const keyword = ref('');
const selected = ref<InsuranceUnit>();
const byId = computed(() => new Map(props.items.map((item) => [item.id, item])));
const parentName = (unit: InsuranceUnit) =>
  unit.idDonViCha === null
    ? '—'
    : (byId.value.get(unit.idDonViCha)?.tenDonVi ?? '#' + unit.idDonViCha);
const rows = computed(() => {
  const term = keyword.value.trim().toLocaleLowerCase('vi');
  return props.items.filter((unit) =>
    [unit.tenDonVi, unit.maDonVi, parentName(unit)].some((value) =>
      value.toLocaleLowerCase('vi').includes(term),
    ),
  );
});
const selection = computed({
  get: () =>
    selected.value ?? (props.selectedId === null ? undefined : byId.value.get(props.selectedId)),
  set: (value) => {
    selected.value = value;
  },
});
const first = ref(0);
</script>

<template>
  <Dialog
    class="movement-controls"
    :visible="true"
    header="Chọn đơn vị BHXH"
    modal
    :style="{ width: 'min(92vw, 48rem)' }"
    @update:visible="!$event && emit('close')"
  >
    <label class="movement-picker-search">
      Tìm theo tên hoặc mã đơn vị
      <AppInput
        v-model="keyword"
        type="search"
        @input="first = 0"
      />
    </label>
    <p
      v-if="error"
      class="bhxh-error"
      role="alert"
    >
      {{ error }} <AppButton
        label="Thử lại"
        text
        @click="emit('retry')"
      />
    </p>
    <DataTable
      v-else
      v-model:selection="selection"
      v-model:first="first"
      :value="rows"
      :loading="loading"
      data-key="id"
      selection-mode="single"
      paginator
      :rows="10"
      scrollable
    >
      <template #empty>
        Không có đơn vị phù hợp.
      </template>
      <Column
        field="tenDonVi"
        header="Tên đơn vị BHXH"
      />
      <Column header="Trực thuộc">
        <template #body="{ data }">
          {{ parentName(data) }}
        </template>
      </Column>
    </DataTable>
    <template #footer>
      <AppButton
        label="Hủy"
        outlined
        @click="emit('close')"
      />
      <AppButton
        label="Chọn đơn vị"
        icon="pi pi-check"
        :disabled="!selection || loading || !!error"
        @click="selection && emit('select', selection)"
      />
    </template>
  </Dialog>
</template>
