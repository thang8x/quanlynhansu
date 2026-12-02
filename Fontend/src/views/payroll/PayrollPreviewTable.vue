<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import Dialog from 'primevue/dialog';
import InputText from 'primevue/inputtext';
import Paginator from 'primevue/paginator';
import { currency } from '@/utils/currency';
import type { HrRecord } from '@/types/common';
import { payrollRowIssue } from './payroll-preview';

const props = defineProps<{ rows: HrRecord[]; review?: boolean }>();
const search = ref('');
const onlyIssues = ref(false);
const first = ref(0);
const selected = ref<HrRecord>();
const visible = computed({
  get: () => Boolean(selected.value),
  set: (open) => {
    if (!open) selected.value = undefined;
  },
});
const rowsPerPage = 10;
const matched = computed(() => {
  const term = search.value.trim().toLocaleLowerCase('vi');
  return props.rows.filter(
    (row) =>
      [row.name, row.employeeId, row.department].some((value) =>
        String(value ?? '')
          .toLocaleLowerCase('vi')
          .includes(term),
      ) &&
      (!props.review || !onlyIssues.value || payrollRowIssue(row)),
  );
});
const page = computed(() => matched.value.slice(first.value, first.value + rowsPerPage));
watch([search, onlyIssues, () => props.rows], () => {
  first.value = 0;
});
const details = [
  { key: 'salary', label: 'Lương cơ bản' },
  { key: 'allowance', label: 'Phụ cấp và thưởng' },
  { key: 'overtimePay', label: 'Tăng ca và ca đêm' },
  { key: 'serviceCharge', label: 'Phí phục vụ' },
  { key: 'insurance', label: 'Bảo hiểm' },
  { key: 'tax', label: 'Thuế TNCN' },
  { key: 'deductions', label: 'Khấu trừ khác' },
];
function amount(value: unknown) {
  return value == null || value === '' || !Number.isFinite(Number(value)) ? '—' : currency(value);
}
</script>

<template>
  <div class="payroll-table-tools">
    <InputText
      v-model="search"
      aria-label="Tìm nhân viên hoặc bộ phận"
      placeholder="Tên, mã nhân viên hoặc bộ phận"
    />
    <label v-if="review"
      ><input v-model="onlyIssues" type="checkbox" /> Chỉ hiện dòng có chênh lệch</label
    >
  </div>
  <div v-if="!matched.length" class="payroll-empty">Không có nhân viên phù hợp.</div>
  <div
    v-else
    class="payroll-table-scroll"
    role="region"
    aria-label="Danh sách phiếu lương mẫu"
    tabindex="0"
  >
    <table class="payroll-table">
      <thead>
        <tr>
          <th scope="col">Nhân viên</th>
          <th scope="col">Bộ phận</th>
          <th class="payroll-number" scope="col">Tổng thu nhập</th>
          <th class="payroll-number" scope="col">Thực lĩnh</th>
          <th v-if="review" scope="col">Đối soát</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in page" :key="row.id">
          <th scope="row">
            <button type="button" class="payroll-text-button" @click="selected = row">
              {{ row.name || row.employeeId }}
            </button>
            <small>{{ row.employeeId }}</small>
          </th>
          <td>{{ row.department || '—' }}</td>
          <td class="payroll-number">{{ amount(row.gross) }}</td>
          <td class="payroll-number">
            <strong>{{ amount(row.amount) }}</strong>
          </td>
          <td v-if="review">
            <span :class="payrollRowIssue(row) ? 'payroll-alert-text' : 'payroll-success-text'">
              {{ payrollRowIssue(row) || 'Khớp số liệu' }}
            </span>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
  <Paginator
    v-if="matched.length > rowsPerPage"
    v-model:first="first"
    :rows="rowsPerPage"
    :total-records="matched.length"
    template="PrevPageLink CurrentPageReport NextPageLink"
    current-page-report-template="{first}–{last} / {totalRecords}"
  />
  <Dialog
    v-model:visible="visible"
    modal
    header="Phiếu lương mẫu"
    :draggable="false"
    :style="{ width: 'min(94vw, 520px)' }"
  >
    <template v-if="selected">
      <h3>{{ selected.name }}</h3>
      <p>{{ [selected.employeeId, selected.department].filter(Boolean).join(' · ') }}</p>
      <dl class="payroll-slip">
        <div v-for="item in details" :key="item.key">
          <dt>{{ item.label }}</dt>
          <dd>{{ amount(selected[item.key]) }}</dd>
        </div>
        <div>
          <dt>Tổng thu nhập</dt>
          <dd>
            <strong>{{ amount(selected.gross) }}</strong>
          </dd>
        </div>
        <div>
          <dt>Thực lĩnh</dt>
          <dd>
            <strong>{{ amount(selected.amount) }}</strong>
          </dd>
        </div>
      </dl>
    </template>
  </Dialog>
</template>
