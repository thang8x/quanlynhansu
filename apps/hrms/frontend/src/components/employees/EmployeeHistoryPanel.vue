<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Dialog from 'primevue/dialog';
import InputText from 'primevue/inputtext';
import InputNumber from 'primevue/inputnumber';
import Select from 'primevue/select';
import AppButton from '@/components/common/AppButton.vue';
import { employeeHistorySections, type EmployeeHistoryField } from '@/constants/employee-history';
import {
  employeeMonth,
  mapEmployeeHistoryToInput,
  type EmployeeHistory,
  type EmployeeHistoryRow,
} from '@/types/employee-history';

const props = defineProps<{
  kind: keyof EmployeeHistory;
  history: EmployeeHistory;
  readonly?: boolean;
  busy?: boolean;
}>();
const emit = defineEmits<{ 'update:history': [EmployeeHistory] }>();
const section = computed(() => employeeHistorySections[props.kind]);
const rows = computed(() => props.history[props.kind]);
const editableFields = computed(() => section.value.fields.filter((field) => !field.displayOnly));
const editing = ref(false);
const editingIndex = ref(-1);
const deletingIndex = ref<number | null>(null);
const draft = reactive<EmployeeHistoryRow>({});
const errors = ref<Record<string, string>>({});
const rowError = ref('');
const booleanOptions = [
  { value: true, label: 'Có' },
  { value: false, label: 'Không' },
];

function display(row: EmployeeHistoryRow, field: EmployeeHistoryField) {
  const value = row[field.key];
  if (value == null || value === '') return '—';
  if (field.kind === 'boolean') return value === true ? 'Có' : value === false ? 'Không' : '—';
  if (field.options)
    return field.options.find((option) => option.value === String(value))?.label ?? String(value);
  if (field.kind === 'month') {
    try {
      return employeeMonth(String(value))?.split('-').reverse().join('/') ?? '—';
    } catch {
      return String(value);
    }
  }
  return String(value);
}
function open(index = -1) {
  if (props.busy || props.readonly) return;
  editingIndex.value = index;
  Object.keys(draft).forEach((key) => delete draft[key]);
  const row = index >= 0 ? rows.value[index] : undefined;
  for (const field of editableFields.value) {
    const value = row?.[field.key];
    if (field.kind === 'boolean') draft[field.key] = value ?? false;
    else if (field.kind === 'year') draft[field.key] = value == null ? null : Number(value);
    else if (field.kind === 'month') {
      try {
        draft[field.key] = employeeMonth(value == null ? null : String(value));
      } catch {
        draft[field.key] = String(value);
      }
    } else draft[field.key] = value == null ? null : String(value);
  }
  errors.value = {};
  rowError.value = '';
  editing.value = true;
}
function saveRow() {
  if (props.busy || props.readonly) return;
  errors.value = {};
  rowError.value = '';
  for (const field of editableFields.value) {
    const value = draft[field.key];
    if (field.required && (value == null || String(value).trim() === ''))
      errors.value[field.key] = 'Vui lòng nhập ' + field.label.toLowerCase() + '.';
    if (field.kind === 'month' && value) {
      try {
        employeeMonth(String(value));
      } catch {
        errors.value[field.key] = 'Tháng năm không hợp lệ.';
      }
    }
    if (
      field.kind === 'year' &&
      value != null &&
      (!Number.isInteger(value) || Number(value) < 1 || Number(value) > new Date().getFullYear())
    )
      errors.value[field.key] = 'Năm sinh không hợp lệ.';
  }
  if (
    draft.thangNamBatDau &&
    draft.thangNamKetThuc &&
    String(draft.thangNamKetThuc) < String(draft.thangNamBatDau)
  )
    errors.value.thangNamKetThuc = 'Tháng kết thúc không được trước tháng bắt đầu.';
  if (Object.keys(errors.value).length) return;
  const nextRows: EmployeeHistoryRow[] = rows.value.map((row) => ({ ...row }));
  const nextRow = { ...draft };
  if (editingIndex.value < 0) nextRows.push(nextRow);
  else {
    // Keep response metadata in the view; the API mapper strips it on submit.
    nextRows[editingIndex.value] = { ...nextRows[editingIndex.value], ...nextRow };
    if (props.kind === 'quanHe' && nextRow.sinhNam !== rows.value[editingIndex.value].sinhNam)
      nextRows[editingIndex.value].tuoi =
        nextRow.sinhNam == null ? null : new Date().getFullYear() - Number(nextRow.sinhNam);
  }
  if (props.kind === 'quanHe' && editingIndex.value < 0)
    nextRow.tuoi =
      nextRow.sinhNam == null ? null : new Date().getFullYear() - Number(nextRow.sinhNam);
  const nextHistory = { ...props.history, [props.kind]: nextRows };
  try {
    mapEmployeeHistoryToInput(nextHistory);
  } catch (error) {
    rowError.value = error instanceof Error ? error.message : 'Dữ liệu không hợp lệ.';
    return;
  }
  emit('update:history', nextHistory);
  editing.value = false;
}
function deleteRow() {
  if (props.busy || props.readonly || deletingIndex.value == null) return;
  emit('update:history', {
    ...props.history,
    [props.kind]: rows.value.filter((_, index) => index !== deletingIndex.value),
  });
  deletingIndex.value = null;
}
</script>

<template>
  <div class="history-panel">
    <header class="history-heading">
      <div>
        <h3>
          {{ section.title }} <span class="history-count">{{ rows.length }}</span>
        </h3>
        <p
          v-if="!readonly"
          class="muted"
        >
          Các thay đổi được lưu cùng hồ sơ nhân viên khi nhấn Lưu.
        </p>
      </div>
      <AppButton
        v-if="!readonly"
        type="button"
        label="Thêm dòng"
        icon="pi pi-plus"
        :disabled="busy"
        @click="open()"
      />
    </header>
    <DataTable
      :value="rows"
      scrollable
      scroll-height="420px"
      show-gridlines
      striped-rows
      :table-style="{ minWidth: kind === 'kinhNghiem' ? '1120px' : '850px' }"
      size="small"
    >
      <template #empty>
        <div class="history-empty">
          Chưa có dữ liệu {{ section.title.toLowerCase() }}.
        </div>
      </template>
      <Column
        header="STT"
        style="width: 56px"
      >
        <template #body="{ index }">
          {{ index + 1 }}
        </template>
      </Column>
      <Column
        v-for="field in section.fields"
        :key="field.key"
        :field="field.key"
        :header="field.label"
      >
        <template #body="{ data }">
          <span class="history-cell">{{ display(data, field) }}</span>
        </template>
      </Column>
      <Column
        v-if="!readonly"
        header="Thao tác"
        frozen
        align-frozen="right"
        style="min-width: 105px"
      >
        <template #body="{ index }">
          <div class="history-row-actions">
            <AppButton
              type="button"
              icon="pi pi-pencil"
              :aria-label="'Sửa dòng ' + (index + 1)"
              title="Sửa"
              text
              :disabled="busy"
              @click="open(index)"
            />
            <AppButton
              type="button"
              icon="pi pi-trash"
              :aria-label="'Xóa dòng ' + (index + 1)"
              title="Xóa"
              text
              severity="danger"
              :disabled="busy"
              @click="deletingIndex = index"
            />
          </div>
        </template>
      </Column>
    </DataTable>
    <Dialog
      v-model:visible="editing"
      modal
      :header="(editingIndex < 0 ? 'Thêm — ' : 'Sửa — ') + section.title"
      :style="{ width: '720px', maxWidth: '95vw' }"
      :closable="!busy"
      :close-on-escape="!busy"
    >
      <div
        class="history-editor"
        @keydown.enter.prevent="saveRow"
      >
        <div
          v-for="field in editableFields"
          :key="field.key"
          class="history-field"
        >
          <label :for="kind + '-' + field.key">{{ field.label }} <span
            v-if="field.required"
            class="required"
          >*</span></label>
          <Select
            v-if="field.kind === 'select' || field.kind === 'boolean'"
            v-model="draft[field.key]"
            :input-id="kind + '-' + field.key"
            :options="field.kind === 'boolean' ? booleanOptions : field.options"
            option-label="label"
            option-value="value"
            placeholder="Chọn thông tin"
            :show-clear="!field.required"
            :disabled="busy"
            :invalid="!!errors[field.key]"
            :aria-describedby="errors[field.key] ? kind + '-error-' + field.key : undefined"
          />
          <InputNumber
            v-else-if="field.kind === 'year'"
            :model-value="draft[field.key] == null ? null : Number(draft[field.key])"
            :input-id="kind + '-' + field.key"
            :use-grouping="false"
            :min="1"
            :max="new Date().getFullYear()"
            :min-fraction-digits="0"
            :max-fraction-digits="0"
            placeholder="yyyy"
            :disabled="busy"
            :invalid="!!errors[field.key]"
            :aria-describedby="errors[field.key] ? kind + '-error-' + field.key : undefined"
            @update:model-value="draft[field.key] = $event"
          />
          <InputText
            v-else
            :id="kind + '-' + field.key"
            :model-value="String(draft[field.key] ?? '')"
            :type="field.kind === 'month' ? 'month' : 'text'"
            :disabled="busy"
            :invalid="!!errors[field.key]"
            :aria-required="field.required"
            :aria-describedby="errors[field.key] ? kind + '-error-' + field.key : undefined"
            @update:model-value="draft[field.key] = $event || null"
          />
          <small
            v-if="errors[field.key]"
            :id="kind + '-error-' + field.key"
            class="field-error"
            role="alert"
          >{{ errors[field.key] }}</small>
        </div>
      </div>
      <p
        v-if="rowError"
        class="field-error"
        role="alert"
      >
        {{ rowError }}
      </p>
      <template #footer>
        <AppButton
          type="button"
          label="Hủy"
          severity="secondary"
          outlined
          :disabled="busy"
          @click="editing = false"
        />
        <AppButton
          type="button"
          label="Áp dụng"
          icon="pi pi-check"
          :disabled="busy"
          @click="saveRow"
        />
      </template>
    </Dialog>
    <Dialog
      :visible="deletingIndex !== null"
      modal
      header="Xóa dòng?"
      :style="{ width: '420px', maxWidth: '95vw' }"
      :closable="!busy"
      :close-on-escape="!busy"
      @update:visible="!$event && (deletingIndex = null)"
    >
      <p>
        Bạn muốn xóa dòng {{ (deletingIndex ?? 0) + 1 }} khỏi {{ section.title.toLowerCase() }}?
      </p>
      <template #footer>
        <AppButton
          type="button"
          label="Hủy"
          severity="secondary"
          outlined
          :disabled="busy"
          @click="deletingIndex = null"
        />
        <AppButton
          type="button"
          label="Xóa"
          severity="danger"
          :disabled="busy"
          @click="deleteRow"
        />
      </template>
    </Dialog>
  </div>
</template>

<style scoped>
.history-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
}
.history-heading h3 {
  margin: 0;
  font-size: 15px;
  color: #334155;
}
.history-heading p {
  margin: 6px 0 0;
  font-size: 12px;
}
.history-count {
  display: inline-block;
  margin-left: 6px;
  padding: 2px 8px;
  border-radius: 10px;
  background: #e8f1fb;
  color: #0067c0;
  font-size: 12px;
}
.history-panel {
  min-width: 0;
}
.history-panel :deep(.p-datatable) {
  border: 1px solid #dce1e7;
  border-radius: 3px;
  font-size: 13px;
}
.history-panel :deep(.p-datatable-thead > tr > th) {
  white-space: nowrap;
  background: #f3f4f6;
  color: #334155;
}
.history-cell {
  display: block;
  max-width: 280px;
  min-width: 65px;
  overflow-wrap: anywhere;
}
.history-empty {
  padding: 28px 12px;
  text-align: center;
  color: #64748b;
}
.history-row-actions {
  display: flex;
  gap: 4px;
}
.history-row-actions :deep(.p-button) {
  width: 32px;
  height: 32px;
}
.history-editor {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  padding-top: 6px;
}
.history-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
  font-size: 13px;
}
.history-field :deep(.p-inputtext),
.history-field :deep(.p-select),
.history-field :deep(.p-inputnumber) {
  width: 100%;
  min-width: 0;
}
.required,
.field-error {
  color: #b42318;
}
@media (max-width: 640px) {
  .history-editor {
    grid-template-columns: 1fr;
  }
  .history-heading {
    align-items: flex-start;
    flex-wrap: wrap;
  }
}
</style>
