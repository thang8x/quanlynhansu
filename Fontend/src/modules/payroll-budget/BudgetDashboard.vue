<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import AppButton from '@/components/common/AppButton.vue';
import AppStatusBadge from '@/components/common/AppStatusBadge.vue';
import BudgetLayout from './BudgetLayout.vue';
import BudgetMetrics from './BudgetMetrics.vue';
import BudgetTable from './BudgetTable.vue';
import { useBudgetPage } from './useBudgetPage';
import {
  dateLabel,
  departmentTotals,
  latestVersion,
  money,
  periodLabel,
  statusLabels,
  totals,
} from './budget';
const router = useRouter();
const { current, period, document, version, store } = useBudgetPage();
const sum = computed(() => totals(version.value?.employees || []));
const costs = computed(() => [
  { label: 'Lương cơ bản', value: sum.value.base },
  { label: 'Phụ cấp', value: sum.value.allowance },
  { label: 'BHXH doanh nghiệp', value: sum.value.insurance },
  { label: 'Chi phí biến động', value: sum.value.variable },
]);
const departments = computed(() => departmentTotals(version.value?.employees || []));
const recent = computed(() =>
  [...store.documents.value]
    .sort((a, b) => b.period.localeCompare(a.period))
    .map((doc) => {
      const latest = latestVersion(doc);
      return {
        id: doc.id,
        code: doc.id,
        period: periodLabel(doc.period),
        status: latest.status,
        total: totals(latest.employees).total,
        version: latest.number,
      };
    }),
);
function changePeriod(event: Event) {
  router.replace({
    name: 'budget-dashboard',
    query: { period: (event.target as HTMLInputElement).value },
  });
}
function open(row: Record<string, string | number>) {
  const doc = store.documents.value.find((item) => item.id === row.id);
  if (doc)
    router.push(
      doc.period < current
        ? { name: 'budget-reports', query: { period: doc.period } }
        : { name: 'budget-detail', params: { id: doc.id } },
    );
}
</script>
<template>
  <BudgetLayout title="Tổng quan dự toán lương" screen="PB01 · Dashboard">
    <template #actions>
      <AppButton
        v-if="period === current"
        :label="document ? 'Mở dự toán tháng' : 'Khởi tạo dự toán'"
        icon="pi pi-plus"
        @click="
          router.push(
            document
              ? { name: 'budget-detail', params: { id: document.id } }
              : { name: 'budget-create' },
          )
        "
      />
      <AppButton
        v-else
        label="Xem báo cáo kỳ"
        icon="pi pi-chart-bar"
        @click="router.push({ name: 'budget-reports', query: { period } })"
      />
    </template>
    <div class="pb-filter">
      <label class="pb-field"
        >Tháng dự toán<input type="month" :value="period" @change="changePeriod"
      /></label>
      <AppStatusBadge
        v-if="version"
        :label="statusLabels[version.status]"
        :severity="version.status === 'APPROVED' ? 'success' : 'info'"
      />
      <span class="pb-muted" v-if="version"
        >Lập ngày {{ dateLabel(version.createdAt) }} · Phiên bản {{ version.number }}</span
      >
    </div>
    <BudgetMetrics :version="version" />
    <div v-if="!document" class="pb-empty">
      Chưa có hồ sơ dự toán cho tháng {{ periodLabel(period) }}.
    </div>
    <template v-else>
      <div class="pb-grid">
        <section class="pb-panel">
          <h2>Cơ cấu chi phí dự kiến</h2>
          <p class="pb-muted">Phạm vi toàn khách sạn · VND</p>
          <div class="pb-bars">
            <div v-for="cost in costs" :key="cost.label">
              <div class="pb-bar-heading">
                <span>{{ cost.label }}</span
                ><strong>{{ money(cost.value) }}</strong>
              </div>
              <div
                class="pb-bar-track"
                role="img"
                :aria-label="cost.label + ': ' + money(cost.value)"
              >
                <span :style="{ width: (sum.total ? (cost.value / sum.total) * 100 : 0) + '%' }" />
              </div>
            </div>
          </div>
        </section>
        <section class="pb-panel">
          <h2>Chi phí theo bộ phận</h2>
          <p class="pb-muted">Tổng hợp từ nhân sự · Không lập dự toán riêng theo bộ phận</p>
          <div class="pb-bars">
            <div v-for="department in departments" :key="department.department">
              <div class="pb-bar-heading">
                <span>{{ department.department }} · {{ department.count }} người</span
                ><strong>{{ money(department.total) }}</strong>
              </div>
              <div
                class="pb-bar-track"
                role="img"
                :aria-label="department.department + ': ' + money(department.total)"
              >
                <span
                  :style="{
                    width:
                      (department.total / Math.max(...departments.map((item) => item.total), 1)) *
                        100 +
                      '%',
                  }"
                />
              </div>
            </div>
          </div>
        </section>
      </div>
      <section class="pb-panel">
        <div class="pb-panel-header">
          <div>
            <h2>Kiểm tra chất lượng dữ liệu</h2>
            <p>Hợp đồng, phụ cấp, thông tin nhân sự và cơ sở đóng BHXH.</p>
          </div>
          <AppButton
            v-if="period === current"
            label="Rà soát hồ sơ"
            severity="secondary"
            outlined
            @click="router.push({ name: 'budget-review', params: { id: document.id } })"
          />
        </div>
        <p v-if="!version?.calculated" class="pb-note">Bản nháp chưa được tính dự toán.</p>
        <p v-else-if="!version.issues.length" class="pb-success">
          Không có lỗi chặn trình duyệt trong bộ dữ liệu minh họa.
        </p>
        <ul v-else>
          <li v-for="(issue, index) in version.issues" :key="index">
            {{ issue.employee }} — {{ issue.message }}
          </li>
        </ul>
      </section>
    </template>
    <section class="pb-panel">
      <div class="pb-panel-header">
        <div>
          <h2>Hồ sơ dự toán gần đây</h2>
          <p>Mỗi tháng một hồ sơ · Giữ lịch sử các phiên bản</p>
        </div>
        <RouterLink :to="{ name: 'budget-list' }">Xem tất cả</RouterLink>
      </div>
      <BudgetTable
        :rows="recent"
        :columns="['code', 'period', 'version', 'total', 'status']"
        :labels="{
          code: 'Mã dự toán',
          period: 'Tháng',
          version: 'Phiên bản',
          total: 'Chi phí doanh nghiệp',
          status: 'Trạng thái',
        }"
        :formatters="{ total: (value) => money(Number(value)) }"
        :status-labels="statusLabels"
        interactive
        @view="open"
      />
    </section>
  </BudgetLayout>
</template>
