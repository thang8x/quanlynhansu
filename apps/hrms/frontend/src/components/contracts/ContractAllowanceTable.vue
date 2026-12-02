<script setup lang="ts">
import InputText from 'primevue/inputtext';
import Select from 'primevue/select';
import InputNumber from 'primevue/inputnumber';
import AppButton from '@/components/common/AppButton.vue';
import { contractMoney } from '@/utils/contract';
import type { AllowanceCatalogItem, ContractAllowanceDto } from '@/types/contract-api';
const props = defineProps<{
  modelValue: ContractAllowanceDto[];
  catalog?: AllowanceCatalogItem[];
  readonly?: boolean;
  busy?: boolean;
  errors?: Record<string, string>;
  loadingDepartmentAllowances?: boolean;
}>();
const emit = defineEmits<{
  'update:modelValue': [ContractAllowanceDto[]];
  load: [];
}>();
const calculationLabels: Record<string, string> = { 1: 'Tiền', 2: '%' };
const timeLabels: Record<string, string> = { 1: 'Tháng', 2: 'Ngày', 3: 'Giờ' };
function selectedAllowance(code: string) {
  return props.catalog?.find((item) => item.maPhuCap === code);
}
function options(index: number) {
  return (props.catalog || []).filter(
    (item) => !props.modelValue.some((row, i) => i !== index && row.maPhuCap === item.maPhuCap),
  );
}
function selectAllowance(index: number, code: string) {
  if (props.busy || props.readonly) return;
  const item = options(index).find((item) => item.maPhuCap === code);
  if (!item) return;
  emit(
    'update:modelValue',
    props.modelValue.map((row, i) =>
      i === index ? { ...row, maPhuCap: item.maPhuCap, tenPhuCap: item.tenPhuCap } : row,
    ),
  );
}
const numbers = [
  { key: 'soTien', label: 'Số tiền' },
  { key: 'tyLe', label: 'Tỷ lệ (% lương BHXH)' },
  { key: 'mucTinh', label: 'Mức tính / tháng' },
] as const;
function update(index: number, key: keyof ContractAllowanceDto, value: unknown) {
  if (props.busy || props.readonly || key === 'mucTinh') return;
  emit(
    'update:modelValue',
    props.modelValue.map((row, i) => (i === index ? { ...row, [key]: value } : row)),
  );
}
function add() {
  if (!props.busy && !props.readonly)
    emit('update:modelValue', [...props.modelValue, { maPhuCap: '', soTien: 0 }]);
}
function remove(index: number) {
  if (!props.busy && !props.readonly)
    emit(
      'update:modelValue',
      props.modelValue.filter((_, i) => i !== index),
    );
}
</script>
<template>
  <section
    class="profile-panel allowance-panel"
    :class="{ 'allowance-panel--editable': !readonly }"
  >
    <div class="panel-top">
      <h2><i v-if="!readonly" class="pi pi-list" aria-hidden="true" /> Phụ cấp</h2>
      <div v-if="!readonly" class="allowance-actions">
        <AppButton
          type="button"
          label="Tải phụ cấp"
          icon="pi pi-download"
          severity="secondary"
          outlined
          :loading="loadingDepartmentAllowances"
          :disabled="busy"
          @click="emit('load')"
        />
        <AppButton
          type="button"
          label="Thêm phụ cấp"
          icon="pi pi-plus"
          :disabled="busy"
          @click="add"
        />
      </div>
    </div>
    <div class="table-scroll">
      <table class="compact-table">
        <thead>
          <tr>
            <th>Mã phụ cấp</th>
            <th>Tên phụ cấp</th>
            <th v-if="!readonly">Loại tính</th>
            <th v-if="!readonly">Đơn vị thời gian</th>
            <th v-for="field in numbers" :key="field.key">
              {{ field.label }}
            </th>
            <th>Ghi chú</th>
            <th v-if="!readonly">Thao tác</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, index) in modelValue" :key="index">
            <td data-label="Mã phụ cấp" class="allowance-code">
              <span v-if="readonly">{{ row.maPhuCap }}</span>
              <Select
                v-else
                :model-value="row.maPhuCap"
                :options="options(index)"
                option-label="tenPhuCap"
                option-value="maPhuCap"
                filter
                filter-by="maPhuCap,tenPhuCap"
                placeholder="Chọn phụ cấp"
                :disabled="busy"
                :aria-label="'Mã phụ cấp dòng ' + (index + 1)"
                @update:model-value="selectAllowance(index, $event)"
              />
              <small class="field-error">{{ errors?.['phuCaps.' + index + '.maPhuCap'] }}</small>
            </td>
            <td data-label="Tên phụ cấp" class="allowance-name">
              {{ selectedAllowance(row.maPhuCap)?.tenPhuCap || row.tenPhuCap || '—'
              }}<small v-if="row.isActive === false"> (Ngừng áp dụng)</small>
            </td>
            <td v-if="!readonly" data-label="Loại tính" class="allowance-meta">
              {{ calculationLabels[String(selectedAllowance(row.maPhuCap)?.loaiTinh)] || '—' }}
            </td>
            <td v-if="!readonly" data-label="Đơn vị" class="allowance-meta">
              {{ timeLabels[String(selectedAllowance(row.maPhuCap)?.donViThoiGian)] || '—' }}
            </td>
            <td
              v-for="field in numbers"
              :key="field.key"
              :data-label="field.label"
              class="allowance-amount"
            >
              <span v-if="readonly">{{ contractMoney(row[field.key] ?? null) }}</span>
              <InputNumber
                v-else
                :model-value="row[field.key]"
                :min="0"
                :max-fraction-digits="4"
                locale="vi-VN"
                :disabled="
                  busy ||
                  field.key === 'mucTinh' ||
                  (field.key === 'soTien' &&
                    Number(selectedAllowance(row.maPhuCap)?.loaiTinh) === 2) ||
                  (field.key === 'tyLe' && Number(selectedAllowance(row.maPhuCap)?.loaiTinh) === 1)
                "
                :aria-label="field.label + ' dòng ' + (index + 1)"
                @update:model-value="update(index, field.key, $event)"
              />
              <small class="field-error">{{
                errors?.['phuCaps.' + index + '.' + field.key]
              }}</small>
            </td>
            <td data-label="Ghi chú" class="allowance-note">
              <span v-if="readonly">{{ row.ghiChu || '—' }}</span
              ><InputText
                v-else
                :model-value="row.ghiChu"
                :disabled="busy"
                :aria-label="'Ghi chú phụ cấp dòng ' + (index + 1)"
                @update:model-value="update(index, 'ghiChu', $event)"
              />
            </td>
            <td v-if="!readonly" class="allowance-remove">
              <AppButton
                type="button"
                icon="pi pi-trash"
                :aria-label="'Xóa phụ cấp dòng ' + (index + 1)"
                severity="danger"
                text
                :disabled="busy"
                @click="remove(index)"
              />
            </td>
          </tr>
          <tr v-if="!modelValue.length">
            <td :colspan="readonly ? 6 : 9">Chưa có khoản phụ cấp.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
<style scoped>
.allowance-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.allowance-actions :deep(.p-button) {
  min-height: 38px;
  border-radius: 8px;
}
.panel-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}
.panel-top h2 {
  margin: 0;
}
.table-scroll {
  overflow: auto;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #fff;
}
table {
  width: 100%;
  border-collapse: collapse;
}
th,
td {
  text-align: left;
  padding: 12px;
  border-bottom: 1px solid #e2e8f0;
  vertical-align: top;
  min-width: 140px;
}
thead th {
  position: sticky;
  top: 0;
  z-index: 1;
  background: #f8fafc;
  color: #475569;
  font-size: 11px;
  white-space: nowrap;
}
tbody tr:hover td {
  background: #fbfdff;
}
:deep(input) {
  width: 140px;
}
.field-error {
  display: block;
  color: #b42318;
  margin-top: 4px;
}

.allowance-panel--editable .panel-top {
  flex-wrap: wrap;
  margin-bottom: 18px;
  gap: 12px;
}
.allowance-panel--editable .panel-top h2 {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0;
  padding: 0;
  border: 0;
  color: #1e293b;
  font-size: 15px;
  font-weight: 650;
}
.allowance-panel--editable h2 i {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: #eff6ff;
  color: #0067c0;
  font-size: 15px;
}
.allowance-panel--editable .allowance-actions {
  flex-wrap: wrap;
  gap: 8px;
}
.allowance-panel--editable .allowance-actions :deep(.p-button) {
  min-height: 36px;
  font-size: 13px;
}
.allowance-panel--editable .table-scroll {
  max-width: 100%;
  overflow-x: auto;
}
.allowance-panel--editable table {
  min-width: 1100px;
  table-layout: fixed;
}
.allowance-panel--editable th,
.allowance-panel--editable td {
  min-width: 0;
  padding: 10px;
  vertical-align: middle;
  font-size: 13px;
  overflow-wrap: anywhere;
}
.allowance-panel--editable thead th {
  white-space: normal;
  line-height: 1.5;
  font-size: 12px;
}
.allowance-panel--editable th:nth-child(1) { width: 170px; }
.allowance-panel--editable th:nth-child(2) { width: 170px; }
.allowance-panel--editable th:nth-child(3) { width: 70px; }
.allowance-panel--editable th:nth-child(4) { width: 80px; }
.allowance-panel--editable th:nth-child(5) { width: 130px; }
.allowance-panel--editable th:nth-child(6) { width: 100px; }
.allowance-panel--editable th:nth-child(7) { width: 130px; }
.allowance-panel--editable th:nth-child(8) { width: 150px; }
.allowance-panel--editable th:nth-child(9) { width: 70px; }
.allowance-panel--editable .allowance-name {
  color: #334155;
  font-weight: 500;
}
.allowance-panel--editable .allowance-remove {
  text-align: center;
}
.allowance-panel--editable td[colspan] {
  padding: 24px;
  text-align: center;
  color: #64748b;
}
.allowance-panel--editable :deep(.p-inputtext),
.allowance-panel--editable :deep(.p-inputnumber),
.allowance-panel--editable :deep(.p-select) {
  width: 100%;
  min-width: 0;
  font-size: 14px;
  border-radius: 8px;
}
.allowance-panel--editable :deep(.p-inputtext),
.allowance-panel--editable :deep(.p-select) {
  height: 40px;
}
.allowance-panel--editable :deep(.p-inputnumber-input) {
  text-align: right;
  font-variant-numeric: tabular-nums;
}
.allowance-panel--editable .field-error:empty {
  display: none;
}
</style>
