<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import AppButton from '@/components/common/AppButton.vue';
import AppStatusBadge from '@/components/common/AppStatusBadge.vue';
import BudgetLayout from './BudgetLayout.vue';
import BudgetMetrics from './BudgetMetrics.vue';
import BudgetTable from './BudgetTable.vue';
import {
  comparable,
  dateLabel,
  departmentTotals,
  money,
  periodLabel,
  statusLabels,
  totals,
} from './budget';
import { useBudgetPage } from './useBudgetPage';
import { downloadBudgetWorkbook } from './budget-export';
const { period, document, version, current } = useBudgetPage();
const router = useRouter();
const department = ref('');
const departments = computed(() => departmentTotals(version.value?.employees || []));
const rows = computed(() =>
  departments.value
    .filter((row) => !department.value || row.department === department.value)
    .map((row, index) => ({ id: String(index), ...row })),
);
const forecast = computed(() =>
  totals(
    (version.value?.employees || []).filter(
      (row) => !department.value || row.department === department.value,
    ),
  ),
);
const hasActual = computed(
  () =>
    document.value &&
    version.value?.status === 'APPROVED' &&
    comparable(document.value) &&
    !department.value,
);
const labels = {
  category: 'Khoản mục',
  forecast: 'Dự toán',
  actual: 'Thực tế đã chốt',
  variance: 'Chênh lệch',
  department: 'Bộ phận',
  count: 'Nhân sự',
  base: 'Lương cơ bản',
  allowance: 'Phụ cấp',
  insurance: 'BHXH doanh nghiệp',
  variable: 'Chi phí biến động',
  total: 'Tổng chi phí',
};
const categories = [
  { key: 'base', label: 'Lương cơ bản' },
  { key: 'allowance', label: 'Phụ cấp' },
  { key: 'insurance', label: 'BHXH doanh nghiệp' },
  { key: 'variable', label: 'Chi phí biến động' },
] as const;
const comparison = computed(() =>
  categories.map((item) => {
    const actual = hasActual.value ? document.value!.actual![item.key] : null;
    return {
      id: item.key,
      category: item.label,
      forecast: forecast.value[item.key],
      actual: actual ?? 'Chờ số liệu',
      variance: actual == null ? '—' : actual - forecast.value[item.key],
    };
  }),
);
const comparisonMax = computed(() =>
  Math.max(
    ...comparison.value.flatMap((row) => [
      row.forecast,
      typeof row.actual === 'number' ? row.actual : 0,
    ]),
    1,
  ),
);
const formatters = Object.fromEntries(
  ['base', 'allowance', 'insurance', 'variable', 'total', 'forecast', 'actual', 'variance'].map(
    (key) => [key, (value: string | number) => (typeof value === 'number' ? money(value) : value)],
  ),
);
function changeMonth(event: Event) {
  department.value = '';
  router.replace({
    name: 'budget-reports',
    query: { period: (event.target as HTMLInputElement).value },
  });
}
function selectVersion(event: Event) {
  router.replace({
    name: 'budget-reports',
    query: { period: period.value, version: (event.target as HTMLSelectElement).value },
  });
}
function download() {
  const metadata =
    document.value && version.value
      ? [
          {
            category:
              'Kỳ ' +
              periodLabel(document.value.period) +
              ' · V' +
              version.value.number +
              ' · ' +
              dateLabel(document.value.from) +
              '–' +
              dateLabel(document.value.to) +
              ' · ' +
              (department.value || 'Toàn khách sạn'),
            forecast: 'VND',
            actual: 'Dữ liệu minh họa',
            variance: '',
          },
        ]
      : [];
  downloadBudgetWorkbook(
    [...metadata, ...comparison.value],
    ['category', 'forecast', 'actual', 'variance'],
    labels,
    'bao-cao-du-toan-' + period.value + '-v' + version.value?.number,
  );
}
</script>
<template>
  <BudgetLayout
    title="Báo cáo dự toán và thực tế"
    screen="PB06 · Báo cáo"
    subtitle="Xem snapshot dự toán theo kỳ và đối chiếu với chi phí lương đã chốt cùng phạm vi."
  >
    <template #actions
      ><AppButton
        label="Về kỳ lương"
        icon="pi pi-arrow-left"
        severity="secondary"
        outlined
        @click="router.push({ name: 'payroll-workspace', query: { period } })" /><AppButton
        label="Xuất Excel"
        icon="pi pi-download"
        :disabled="!document || !version?.calculated"
        @click="download"
    /></template>
    <section class="pb-panel">
      <div class="pb-filter">
        <label class="pb-field"
          >Tháng báo cáo<input type="month" :value="period" @change="changeMonth"
        /></label>
        <label v-if="document" class="pb-field"
          >Phiên bản<select :value="version?.number" @change="selectVersion">
            <option v-for="item in document.versions" :key="item.number" :value="item.number">
              V{{ item.number }} · {{ statusLabels[item.status] }}
            </option>
          </select></label
        >
        <label class="pb-field"
          >Bộ phận (dự toán)<select v-model="department">
            <option value="">Toàn khách sạn</option>
            <option v-for="item in departments" :key="item.department">
              {{ item.department }}
            </option>
          </select></label
        >
        <AppStatusBadge
          v-if="version"
          :label="statusLabels[version.status]"
          :severity="version.status === 'APPROVED' ? 'success' : 'info'"
        />
      </div>
      <p v-if="period < current" class="pb-note" style="margin-bottom: 0">
        Kỳ quá khứ · Chỉ xem báo cáo, lịch sử và xuất dữ liệu. Không tạo lại hoặc thay đổi snapshot.
      </p>
    </section>
    <div v-if="!document || !version" class="pb-empty">
      Chưa có báo cáo dự toán của kỳ này. Không lấy số liệu kỳ khác để thay thế.
    </div>
    <template v-else>
      <BudgetMetrics :version="version" />
      <p class="pb-caption">
        Khoảng báo cáo: {{ dateLabel(document.from) }} – {{ dateLabel(document.to) }} · VND ·
        {{ department || 'Toàn khách sạn' }}. Các chỉ số tổng quan phía trên luôn thể hiện toàn
        khách sạn.
      </p>
      <div v-if="!hasActual" class="pb-note pb-warning">
        {{
          department
            ? 'Chưa có chi phí thực tế theo bộ phận trong bộ dữ liệu mẫu; chỉ hiển thị phần dự toán đã lọc.'
            : 'Chờ số liệu thực tế cùng phạm vi và phiên bản dự toán được duyệt. Không dùng kết quả lương chưa chốt để đối chiếu.'
        }}
      </div>
      <div v-else class="pb-note">
        Dữ liệu thực tế minh họa từ kỳ đã hoàn tất, cùng khoảng ngày 20–cuối tháng và cùng loại
        tiền. Chưa kết nối số liệu lương thật.
      </div>
      <div class="pb-grid">
        <section class="pb-panel">
          <h2>Dự toán và chi phí thực tế</h2>
          <p class="pb-muted">
            Chi phí theo khoản mục · VND · {{ department || 'Toàn khách sạn' }}
          </p>
          <div class="pb-legend">
            <span>Dự toán</span><span v-if="hasActual" class="actual">Thực tế đã chốt (mẫu)</span>
          </div>
          <div class="pb-bars">
            <div v-for="row in comparison" :key="row.id">
              <div class="pb-bar-heading">
                <span>{{ row.category }}</span
                ><strong>{{ money(row.forecast) }}</strong>
              </div>
              <div
                class="pb-bar-track"
                role="img"
                :aria-label="'Dự toán ' + row.category + ': ' + money(row.forecast)"
              >
                <span :style="{ width: (row.forecast / comparisonMax) * 100 + '%' }" />
              </div>
              <template v-if="typeof row.actual === 'number'"
                ><div class="pb-bar-heading" style="margin-top: 6px">
                  <span class="pb-muted">Thực tế</span><span>{{ money(row.actual) }}</span>
                </div>
                <div
                  class="pb-bar-track actual"
                  role="img"
                  :aria-label="'Thực tế ' + row.category + ': ' + money(row.actual)"
                >
                  <span :style="{ width: (row.actual / comparisonMax) * 100 + '%' }" /></div
              ></template>
            </div>
          </div>
        </section>
        <section class="pb-panel">
          <h2>Chênh lệch theo khoản mục</h2>
          <p class="pb-caption">Chênh lệch = thực tế − dự toán. Số dương là vượt dự toán.</p>
          <BudgetTable
            :rows="comparison"
            :columns="['category', 'forecast', 'actual', 'variance']"
            :labels="labels"
            :formatters="formatters"
          />
        </section>
      </div>
      <section class="pb-panel">
        <div class="pb-panel-header">
          <div>
            <h2>Dự toán theo bộ phận</h2>
            <p>Tổng hợp chỉ đọc từ snapshot đang xem.</p>
          </div>
        </div>
        <BudgetTable
          :rows="rows"
          :columns="['department', 'count', 'base', 'allowance', 'insurance', 'variable', 'total']"
          :labels="labels"
          :formatters="formatters"
        />
      </section>
      <section class="pb-panel">
        <h2>Lịch sử các phiên bản</h2>
        <ul class="pb-history">
          <li v-for="item in document.versions" :key="item.number">
            <small>{{ dateLabel(item.createdAt) }} · {{ item.creator }}</small
            ><button
              class="table-link"
              @click="
                router.replace({
                  name: 'budget-reports',
                  query: { period, version: String(item.number) },
                })
              "
            >
              Phiên bản {{ item.number }} · {{ statusLabels[item.status] }}
            </button>
          </li>
        </ul>
      </section>
    </template>
  </BudgetLayout>
</template>
