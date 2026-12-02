<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import AppButton from '@/components/common/AppButton.vue';
import { usePermission } from '@/composables/usePermission';
import BudgetLayout from './BudgetLayout.vue';
import BudgetTable from './BudgetTable.vue';
import { dateLabel, latestVersion, money, periodLabel, statusLabels, totals } from './budget';
import { useBudgetPage } from './useBudgetPage';
import { downloadBudgetWorkbook } from './budget-export';
const { store, current } = useBudgetPage();
const router = useRouter();
const permission = usePermission();
const error = ref('');
const search = ref(''),
  month = ref(''),
  status = ref('');
const columns = [
  'code',
  'period',
  'createdAt',
  'count',
  'base',
  'allowance',
  'insurance',
  'variable',
  'total',
  'status',
  'creator',
];
const labels = {
  code: 'Mã dự toán',
  period: 'Tháng dự toán',
  createdAt: 'Ngày lập',
  count: 'Nhân sự',
  base: 'Lương cơ bản',
  allowance: 'Phụ cấp',
  insurance: 'BHXH doanh nghiệp',
  variable: 'Chi phí biến động',
  total: 'Tổng chi phí',
  status: 'Trạng thái',
  creator: 'Người lập',
};
const rows = computed(() =>
  [...store.documents.value]
    .sort((a, b) => b.period.localeCompare(a.period))
    .filter((doc) => {
      const version = latestVersion(doc);
      return (
        (!month.value || doc.period === month.value) &&
        (!status.value || version.status === status.value) &&
        (!search.value || doc.id.toLowerCase().includes(search.value.toLowerCase()))
      );
    })
    .map((doc) => {
      const version = latestVersion(doc);
      return {
        id: doc.id,
        code: doc.id,
        period: periodLabel(doc.period),
        createdAt: dateLabel(version.createdAt),
        count: version.employees.length,
        ...totals(version.employees),
        status: version.status,
        creator: version.creator,
      };
    }),
);
const formatters = Object.fromEntries(
  ['base', 'allowance', 'insurance', 'variable', 'total'].map((key) => [
    key,
    (value: string | number) => money(Number(value)),
  ]),
);
function open(row: Record<string, string | number>) {
  const doc = store.documents.value.find((item) => item.id === row.id);
  if (doc)
    router.push(
      doc.period < current
        ? { name: 'budget-reports', query: { period: doc.period } }
        : { name: 'budget-detail', params: { id: doc.id } },
    );
}

function currentRow(row: Record<string, string | number>) {
  return store.documents.value.find((item) => item.id === row.id)?.period === current;
}
function history(row: Record<string, string | number>) {
  const doc = store.documents.value.find((item) => item.id === row.id);
  if (doc)
    router.push(
      doc.period < current
        ? { name: 'budget-reports', query: { period: doc.period } }
        : { name: 'budget-detail', params: { id: doc.id }, query: { tab: 'history' } },
    );
}
function adjust(row: Record<string, string | number>) {
  if (!currentRow(row) || !permission.can('payroll', 'edit')) return;
  try {
    store.adjust(String(row.id));
    router.push({ name: 'budget-create' });
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Không thể tạo phiên bản điều chỉnh.';
  }
}
</script>
<template>
  <BudgetLayout title="Dự toán lương theo tháng" screen="PB02 · Danh sách">
    <template #actions
      ><AppButton
        label="Xuất Excel"
        icon="pi pi-download"
        severity="secondary"
        outlined
        @click="downloadBudgetWorkbook(rows, columns, labels, 'danh-sach-du-toan')" /><AppButton
        label="Khởi tạo / tính dự toán"
        icon="pi pi-plus"
        @click="router.push({ name: 'budget-create' })"
    /></template>
    <div v-if="error" class="pb-error" role="alert">{{ error }}</div>
    <section class="pb-panel">
      <div class="pb-filter">
        <label class="pb-field"
          >Tìm mã dự toán<input v-model="search" placeholder="VD: DTL-202611" type="search"
        /></label>
        <label class="pb-field">Tháng<input v-model="month" type="month" /></label>
        <label class="pb-field"
          >Trạng thái<select v-model="status">
            <option value="">Tất cả trạng thái</option>
            <option v-for="(label, key) in statusLabels" :key="key" :value="key">
              {{ label }}
            </option>
          </select></label
        >
        <AppButton
          label="Xóa bộ lọc"
          severity="secondary"
          text
          @click="
            search = '';
            month = '';
            status = '';
          "
        />
      </div>
      <p class="pb-caption">
        Mở kỳ hiện tại để tính lại bản nháp, điều chỉnh hoặc duyệt. Kỳ quá khứ mở trực tiếp báo cáo
        đã lưu.
      </p>
      <BudgetTable
        :rows="rows"
        :columns="columns"
        :labels="labels"
        :formatters="formatters"
        :status-labels="statusLabels"
        interactive
        @view="open"
      >
        <template #actions="{ row }">
          <div class="pb-toolbar">
            <AppButton label="Xem" text @click="open(row)" />
            <AppButton label="Lịch sử" text severity="secondary" @click="history(row)" />
            <AppButton
              v-if="currentRow(row) && ['DRAFT', 'RETURNED'].includes(String(row.status))"
              label="Tính lại"
              text
              :disabled="!permission.can('payroll', 'edit')"
              @click="router.push({ name: 'budget-create' })"
            />
            <AppButton
              v-if="currentRow(row) && row.status === 'APPROVED'"
              label="Điều chỉnh"
              text
              :disabled="!permission.can('payroll', 'edit')"
              @click="adjust(row)"
            />
          </div>
        </template>
      </BudgetTable>
    </section>
  </BudgetLayout>
</template>
