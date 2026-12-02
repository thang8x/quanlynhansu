<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import AppButton from '@/components/common/AppButton.vue';
import AppStatusBadge from '@/components/common/AppStatusBadge.vue';
import { usePermission } from '@/composables/usePermission';
import BudgetLayout from './BudgetLayout.vue';
import BudgetMetrics from './BudgetMetrics.vue';
import BudgetTable from './BudgetTable.vue';
import {
  canWrite,
  dateLabel,
  departmentTotals,
  latestVersion,
  money,
  periodLabel,
  statusLabels,
} from './budget';
import { useBudgetPage } from './useBudgetPage';
import { downloadBudgetWorkbook } from './budget-export';
const { document, version, route, store, current } = useBudgetPage();
const router = useRouter(),
  permission = usePermission();
const tab = ref(typeof route.query.tab === 'string' ? route.query.tab : 'overview');
const tabs = [
  { key: 'overview', label: 'Tổng quan' },
  { key: 'employees', label: 'Nhân sự' },
  { key: 'allowances', label: 'Phụ cấp' },
  { key: 'insurance', label: 'BHXH' },
  { key: 'variable', label: 'Chi phí biến động' },
  { key: 'departments', label: 'Tổng hợp bộ phận' },
  { key: 'history', label: 'Lịch sử' },
];
const department = ref(''),
  search = ref(''),
  error = ref('');
const departments = computed(() => [
  ...new Set(version.value?.employees.map((row) => row.department) || []),
]);
const employees = computed(() =>
  (version.value?.employees || []).filter(
    (row) =>
      (!department.value || row.department === department.value) &&
      (!search.value ||
        (row.id + ' ' + row.name).toLowerCase().includes(search.value.toLowerCase())),
  ),
);
const employeeRows = computed(() =>
  employees.value.map((row) => ({
    ...row,
    employeeCode: row.id,
    salary: row.monthlySalary ?? '—',
    insuranceBase: row.insuranceBase ?? '—',
  })),
);
const departmentRows = computed(() =>
  departmentTotals(employees.value).map((row, index) => ({ id: String(index), ...row })),
);
const columns = computed(() => {
  if (tab.value === 'departments')
    return ['department', 'count', 'base', 'allowance', 'insurance', 'variable', 'total'];
  if (tab.value === 'allowances')
    return ['employeeCode', 'name', 'department', 'allowance', 'approval'];
  if (tab.value === 'insurance')
    return ['employeeCode', 'name', 'department', 'insuranceBase', 'insurance'];
  if (tab.value === 'variable') return ['employeeCode', 'name', 'department', 'variable'];
  return [
    'employeeCode',
    'name',
    'department',
    'position',
    'base',
    'allowance',
    'insuranceBase',
    'insurance',
    'variable',
    'total',
  ];
});
const rows = computed(() =>
  tab.value === 'departments'
    ? departmentRows.value
    : employeeRows.value.map((row) => ({
        id: row.id,
        employeeCode: row.employeeCode,
        name: row.name,
        department: row.department || 'Chưa có bộ phận',
        position: row.position || 'Chưa có chức vụ',
        base: row.base,
        allowance: row.allowance,
        insuranceBase: row.insuranceBase,
        insurance: row.insurance,
        variable: row.variable,
        total: row.total,
        approval: row.allowanceApproved ? 'Đã duyệt' : 'Đã loại khỏi dự toán',
      })),
);
const labels: Record<string, string> = {
  employeeCode: 'Mã nhân viên',
  name: 'Họ tên',
  department: 'Bộ phận',
  position: 'Chức vụ',
  base: 'Lương dự kiến',
  allowance: 'Phụ cấp',
  insuranceBase: 'Cơ sở đóng BHXH',
  insurance: 'BHXH doanh nghiệp',
  variable: 'Chi phí biến động',
  total: 'Chi phí doanh nghiệp',
  approval: 'Trạng thái phụ cấp',
  count: 'Nhân sự',
};
const formatters = Object.fromEntries(
  ['base', 'allowance', 'insuranceBase', 'insurance', 'variable', 'total'].map((key) => [
    key,
    (value: string | number) => (typeof value === 'number' ? money(value) : value),
  ]),
);
const editable = computed(
  () =>
    document.value &&
    version.value &&
    canWrite(document.value, version.value) &&
    permission.can('payroll', 'edit') &&
    version.value.number === latestVersion(document.value).number,
);
const canAdjust = computed(
  () =>
    document.value?.period === current &&
    version.value?.status === 'APPROVED' &&
    version.value.number === latestVersion(document.value).number &&
    permission.can('payroll', 'edit'),
);
function adjust() {
  if (!document.value || !canAdjust.value) return;
  try {
    store.adjust(document.value.id);
    router.push({ name: 'budget-create' });
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Không thể tạo phiên bản.';
  }
}
function selectVersion(event: Event) {
  router.replace({
    name: 'budget-detail',
    params: route.params,
    query: { version: (event.target as HTMLSelectElement).value },
  });
}
function exportRows() {
  downloadBudgetWorkbook(
    rows.value,
    columns.value,
    labels,
    (document.value?.id || 'du-toan') + '-v' + version.value?.number,
  );
}
</script>
<template>
  <BudgetLayout
    :title="document ? 'Dự toán lương tháng ' + periodLabel(document.period) : 'Chi tiết dự toán'"
    screen="PB04 · Chi tiết"
  >
    <template #actions>
      <template v-if="document && version">
        <AppButton
          label="Báo cáo"
          icon="pi pi-chart-bar"
          severity="secondary"
          outlined
          @click="
            router.push({
              name: 'budget-reports',
              query: { period: document.period, version: String(version.number) },
            })
          "
        />
        <AppButton
          v-if="editable"
          label="Tính lại bản nháp"
          icon="pi pi-refresh"
          severity="secondary"
          outlined
          @click="router.push({ name: 'budget-create' })"
        />
        <AppButton
          v-if="canAdjust"
          label="Tạo bản điều chỉnh"
          icon="pi pi-copy"
          severity="secondary"
          outlined
          @click="adjust"
        />
        <AppButton
          v-if="document.period === current"
          label="Rà soát & phê duyệt"
          icon="pi pi-check-square"
          @click="
            router.push({
              name: 'budget-review',
              params: { id: document.id },
              query: { version: String(version.number) },
            })
          "
        />
      </template>
    </template>
    <div v-if="error" class="pb-error" role="alert">{{ error }}</div>
    <div v-if="!document || !version" class="pb-empty">
      Không tìm thấy hồ sơ hoặc phiên bản dự toán.
      <RouterLink :to="{ name: 'budget-list' }">Về danh sách</RouterLink>.
    </div>
    <template v-else>
      <section class="pb-panel">
        <div class="pb-panel-header">
          <div>
            <h2>{{ document.id }}</h2>
            <p>Phạm vi toàn khách sạn · Snapshot theo phiên bản</p>
          </div>
          <div class="pb-toolbar">
            <label class="pb-field"
              >Phiên bản<select :value="version.number" @change="selectVersion">
                <option v-for="item in document.versions" :key="item.number" :value="item.number">
                  V{{ item.number }} · {{ statusLabels[item.status] }}
                </option>
              </select></label
            ><AppStatusBadge
              :label="statusLabels[version.status]"
              :severity="version.status === 'APPROVED' ? 'success' : 'info'"
            />
          </div>
        </div>
        <dl class="pb-summary">
          <div>
            <dt>Khoảng dự toán</dt>
            <dd>{{ dateLabel(document.from) }} – {{ dateLabel(document.to) }}</dd>
          </div>
          <div>
            <dt>Ngày tạo phiên bản</dt>
            <dd>{{ dateLabel(version.createdAt) }}</dd>
          </div>
          <div>
            <dt>Người lập</dt>
            <dd>{{ version.creator }}</dd>
          </div>
          <div>
            <dt>Phương pháp</dt>
            <dd>Lịch làm việc bình thường giả định</dd>
          </div>
        </dl>
      </section>
      <div v-if="version.status === 'APPROVED'" class="pb-note">
        Phiên bản này đã được duyệt và chỉ đọc. Điều chỉnh được lưu thành phiên bản mới.
      </div>
      <BudgetMetrics :version="version" />
      <section class="pb-panel">
        <nav class="pb-tabs" role="tablist" aria-label="Chi tiết dự toán">
          <button
            v-for="item in tabs"
            :key="item.key"
            role="tab"
            :aria-selected="tab === item.key"
            @click="tab = item.key"
          >
            {{ item.label }}
          </button>
        </nav>
        <div v-if="tab === 'overview'">
          <h2>Căn cứ dự toán</h2>
          <p>{{ version.assumption }}</p>
          <p class="pb-note">
            Chi phí được tổng hợp từ nhân viên trong snapshot này. Bộ phận chỉ dùng để nhóm và báo
            cáo; không có hồ sơ hay quy trình duyệt riêng.
          </p>
          <p class="pb-muted">
            Lương, phụ cấp và BHXH được minh họa từ chính sách mẫu. Không dùng chấm công thực tế;
            không thay cơ sở BHXH bị thiếu bằng lương hợp đồng. Chi phí biến động là khoản giả định
            đã duyệt, không phải tăng ca thực tế.
          </p>
          <p v-if="!version.calculated" class="pb-note">
            Bản nháp chưa tính. Mở thiết lập để chọn bộ dữ liệu và tính dự toán.
          </p>
          <div v-else-if="version.issues.length" class="pb-error" role="alert">
            Có {{ version.issues.filter((issue) => issue.critical).length }} lỗi chặn trình và
            {{ version.issues.filter((issue) => !issue.critical).length }} cảnh báo. Xem bước Rà
            soát để xử lý.
          </div>
        </div>
        <div v-else-if="tab === 'history'">
          <h2>Lịch sử phiên bản {{ version.number }}</h2>
          <ul class="pb-history">
            <li v-for="(event, index) in version.history" :key="index">
              <small>{{ dateLabel(event.at) }} · {{ event.actor }}</small
              >{{ event.message }}
            </li>
          </ul>
        </div>
        <template v-else>
          <div class="pb-filter">
            <label class="pb-field"
              >Bộ phận<select v-model="department">
                <option value="">Toàn khách sạn</option>
                <option v-for="item in departments" :key="item">{{ item }}</option>
              </select></label
            >
            <label class="pb-field"
              >Nhân viên<input v-model="search" type="search" placeholder="Mã hoặc họ tên"
            /></label>
            <AppButton
              label="Xuất Excel"
              severity="secondary"
              outlined
              icon="pi pi-download"
              @click="exportRows"
            />
          </div>
          <p v-if="tab === 'insurance'" class="pb-caption">
            Cơ sở BHXH lấy từ lịch sử đã duyệt. Khoản BHXH doanh nghiệp là giá trị chính sách mẫu
            của kỳ, không tự chia theo ngày.
          </p>
          <p v-if="tab === 'departments'" class="pb-caption">
            Tổng hợp chỉ đọc từ chi tiết nhân sự của phiên bản đang mở.
          </p>
          <BudgetTable :rows="rows" :columns="columns" :labels="labels" :formatters="formatters" />
        </template>
      </section>
    </template>
  </BudgetLayout>
</template>
