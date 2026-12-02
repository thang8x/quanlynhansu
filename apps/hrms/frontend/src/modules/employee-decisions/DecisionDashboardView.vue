<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import AppButton from '@/components/common/AppButton.vue';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import { useEmployeeDecisionPermission } from '@/composables/useEmployeeDecisionPermission';
import { employeeDecisionService as service } from '@/services/modules/employee-decision.service';
import DecisionPage from './DecisionPage.vue';
import DecisionStatus from './DecisionStatus.vue';
import { decisionDate, decisionPhaseStatusLabels as decisionStatusLabels } from './decision-domain';
const router = useRouter();
const { canCreate } = useEmployeeDecisionPermission();
const period = ref('all'),
  status = ref('');
const documents = computed(() =>
  service.records.value.filter(
    (row) =>
      (period.value === 'all' || row.date.startsWith(period.value)) &&
      (!status.value || row.status === status.value),
  ),
);
const metrics = computed(() => [
  {
    label: 'Tổng quyết định',
    count: documents.value.length,
    note: 'Tổng quyết định trong kỳ',
    icon: 'folder_open',
  },
  {
    label: 'Đang soạn / Điều chỉnh',
    count: documents.value.filter((row) => ['Draft', 'Returned'].includes(row.status)).length,
    note: 'Quyết định đang soạn',
    icon: 'edit_document',
  },
  {
    label: 'Chờ duyệt',
    count: documents.value.filter((row) =>
      ['PendingHOD', 'PendingHR', 'PendingBOD'].includes(row.status),
    ).length,
    note: 'Trạng thái 02',
    icon: 'hourglass_top',
  },
  {
    label: 'Chờ ban hành',
    count: documents.value.filter((row) => row.status === 'PendingIssue').length,
    note: 'Đã duyệt, chờ HR ban hành',
    icon: 'approval',
  },
  {
    label: 'Đã ban hành',
    count: documents.value.filter((row) => row.status === 'Issued').length,
    note: 'Trạng thái 05',
    icon: 'check_circle',
  },
  {
    label: 'Đã hủy',
    count: documents.value.filter((row) => row.status === 'Cancelled').length,
    note: 'Trạng thái 99',
    icon: 'cancel',
  },
]);
const months = computed(() =>
  [...new Set(service.records.value.map((row) => row.date.slice(0, 7)))].sort(),
);
const monthly = computed(() =>
  months.value.map((month) => ({
    month,
    issued: documents.value.filter((row) => row.date.startsWith(month) && row.status === 'Issued')
      .length,
    pending: documents.value.filter((row) => row.date.startsWith(month) && row.status !== 'Issued')
      .length,
  })),
);
const max = computed(() => Math.max(1, ...monthly.value.map((row) => row.issued + row.pending)));
const types = computed(() =>
  [...new Set(documents.value.flatMap((row) => row.types))].map((type) => ({
    type,
    count: documents.value.filter((row) => row.types.includes(type)).length,
  })),
);
function open(id: string) {
  router.push({ name: 'decision-detail', params: { id } });
}
</script>
<template>
  <DecisionPage
    title="Dashboard Quyết định Nhân sự"
    screen="Dashboard"
    subtitle="Theo dõi tiến độ điều chuyển, bổ nhiệm, điều chỉnh lương và phụ cấp toàn khách sạn."
  >
    <template #actions
      ><select v-model="period" aria-label="Bộ lọc thời gian">
        <option value="all">Tất cả thời gian</option>
        <option v-for="month in months" :key="month" :value="month">
          {{ month.slice(5) }} / {{ month.slice(0, 4) }}
        </option></select
      ><select v-model="status" aria-label="Bộ lọc trạng thái">
        <option value="">Tất cả trạng thái</option>
        <option v-for="(label, key) in decisionStatusLabels" :key="key" :value="key">
          {{ label }}
        </option></select
      ><AppButton
        unstyled
        class="ed-primary"
        :disabled="!canCreate"
        @click="router.push({ name: 'decision-create' })"
        ><span class="material-symbols-outlined">add</span>Tạo quyết định</AppButton
      ></template
    >
    <div class="ed-stack">
      <section class="ed-kpis">
        <article v-for="metric in metrics" :key="metric.label" class="ed-kpi">
          <div class="flex items-center justify-between">
            <span class="font-label text-label-md text-light-on-surface-variant">{{
              metric.label
            }}</span
            ><span class="material-symbols-outlined text-light-primary">{{ metric.icon }}</span>
          </div>
          <strong>{{ metric.count }}</strong>
          <p class="text-body-sm text-light-on-surface-variant">{{ metric.note }}</p>
        </article>
      </section>
      <section class="grid grid-cols-12 gap-6">
        <div class="col-span-7 ed-card">
          <h2 class="font-headline text-title-md">Biểu đồ quyết định theo tháng</h2>
          <p class="text-body-sm text-light-on-surface-variant mt-1">
            Số lượng hồ sơ trong bộ dữ liệu đang lọc
          </p>
          <div class="ed-month-chart">
            <div v-for="month in monthly" :key="month.month">
              <strong>{{ month.issued + month.pending }}</strong>
              <div class="ed-month-bars">
                <span
                  :style="{ height: (month.issued / max) * 130 + 'px' }"
                  :aria-label="'Đã ban hành: ' + month.issued"
                /><span
                  :style="{ height: (month.pending / max) * 130 + 'px' }"
                  :aria-label="'Trạng thái còn lại: ' + month.pending"
                />
              </div>
              <small>{{ month.month.slice(5) }}/{{ month.month.slice(2, 4) }}</small>
            </div>
          </div>
          <p class="text-body-sm text-light-on-surface-variant">
            ■ Đã ban hành &nbsp; ▧ Trạng thái còn lại
          </p>
        </div>
        <div class="col-span-5 ed-card">
          <h2 class="font-headline text-title-md">Phân loại quyết định</h2>
          <p class="text-body-sm text-light-on-surface-variant mt-1">
            Một hồ sơ có thể có nhiều nội dung điều chỉnh.
          </p>
          <div v-for="item in types" :key="item.type" class="mt-3">
            <div class="flex justify-between mb-1 text-body-sm">
              <span>{{ item.type }}</span
              ><strong>{{ item.count }}</strong>
            </div>
            <div class="ed-bar-track">
              <span :style="{ width: (item.count / Math.max(documents.length, 1)) * 100 + '%' }" />
            </div>
          </div>
        </div>
      </section>
      <section class="grid grid-cols-12 gap-6">
        <div class="col-span-7 ed-card">
          <div class="flex justify-between mb-4">
            <h2 class="font-title text-title-md">Danh sách quyết định gần đây</h2>
            <RouterLink :to="{ name: 'decision-list' }" class="text-label-md"
              >Xem tất cả</RouterLink
            >
          </div>
          <DataTable :value="documents.slice(0, 5)" scrollable
            ><Column header="Số QĐ"
              ><template #body="{ data }"
                ><button class="ed-link font-mono" @click="open(data.id)">
                  {{ data.code }}
                </button></template
              ></Column
            ><Column field="title" header="Tên quyết định" /><Column header="Hiệu lực"
              ><template #body="{ data }">{{ decisionDate(data.effectiveDate) }}</template></Column
            ><Column header="Trạng thái"
              ><template #body="{ data }"
                ><DecisionStatus :status="data.status" /></template></Column
            ><template #empty>Không có quyết định phù hợp.</template></DataTable
          >
        </div>
        <div class="col-span-5 ed-card">
          <h2 class="font-title text-title-md mb-4">Công việc cần xử lý</h2>
          <div
            v-for="row in documents
              .filter((item) => !['Issued', 'Rejected', 'Cancelled'].includes(item.status))
              .slice(0, 4)"
            :key="row.id"
            class="ed-task"
          >
            <div>
              <strong class="text-label-md">{{ row.code }}</strong>
              <p class="text-body-sm text-light-on-surface-variant mt-1">{{ row.title }}</p>
              <DecisionStatus :status="row.status" />
            </div>
            <AppButton
              unstyled
              class="ed-secondary"
              @click="
                router.push(
                  row.status === 'PendingIssue'
                    ? { name: 'decision-issue', params: { id: row.id } }
                    : ['Draft', 'Returned'].includes(row.status)
                      ? { name: 'decision-edit', params: { id: row.id } }
                      : { name: 'decision-approvals', query: { id: row.id } },
                )
              "
              >Mở</AppButton
            >
          </div>
        </div>
      </section>
    </div>
  </DecisionPage>
</template>
<style scoped>
.ed-month-chart {
  display: flex;
  align-items: flex-end;
  justify-content: space-around;
  gap: 16px;
  padding: 24px 0 12px;
  min-height: 200px;
}
.ed-month-chart > div {
  text-align: center;
}
.ed-month-bars {
  height: 140px;
  display: flex;
  align-items: flex-end;
  gap: 7px;
  padding-top: 10px;
}
.ed-month-bars span {
  width: 28px;
  min-height: 2px;
  background: #005396;
  border-radius: 4px 4px 0 0;
}
.ed-month-bars span + span {
  background: #c1d9ff;
}
.ed-task {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 14px 0;
  border-top: 1px solid #c1c7d3;
}
.ed-task .ed-status {
  margin-top: 7px;
}
</style>
