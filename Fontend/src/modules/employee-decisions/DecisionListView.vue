<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import AppButton from '@/components/common/AppButton.vue';
import { useConfirm } from '@/composables/useConfirm';
import { useToast } from '@/composables/useToast';
import { useEmployeeDecisionPermission } from '@/composables/useEmployeeDecisionPermission';
import { employeeDecisionService as service } from '@/services/modules/employee-decision.service';
import { downloadBudgetWorkbook } from '@/modules/payroll-budget/budget-export';
import type { HrRecord } from '@/types/common';
import type { EmployeeDecision } from '@/types/employee-decision';
import DecisionPage from './DecisionPage.vue';
import DecisionStatus from './DecisionStatus.vue';
import { decisionDate, decisionPhaseStatusLabels as decisionStatusLabels } from './decision-domain';
const router = useRouter(),
  confirm = useConfirm(),
  toast = useToast();
const { actor, can, canCreate } = useEmployeeDecisionPermission();
const decisionTypes = computed(() => [
  ...new Set(service.records.value.flatMap((row) => row.types)),
]);
const departmentCatalog = computed(() => [
  ...new Set(service.records.value.flatMap((row) => row.departments)),
]);
const busy = ref(false);
const filters = ref({ code: '', keyword: '', type: '', department: '', status: '' });
const rows = computed(() =>
  service.records.value.filter((row) => {
    const f = filters.value,
      keyword = f.keyword.toLocaleLowerCase('vi');
    const names = row.changes
      .map(
        (change) =>
          change.employee?.name ||
          service.employees.find((employee) => employee.id === change.employeeId)?.name ||
          '',
      )
      .join(' ');
    return (
      (!f.code || row.code.toLowerCase().includes(f.code.toLowerCase())) &&
      (!keyword || (row.title + ' ' + names).toLocaleLowerCase('vi').includes(keyword)) &&
      (!f.type || row.types.includes(f.type)) &&
      (!f.department || row.departments.includes(f.department)) &&
      (!f.status || row.status === f.status)
    );
  }),
);
function open(row: EmployeeDecision) {
  router.push({ name: 'decision-detail', params: { id: row.id } });
}
function remove(row: EmployeeDecision) {
  if (busy.value) return;
  confirm(
    async () => {
      if (busy.value) return;
      busy.value = true;
      try {
        await service.remove(row.id, row.rowVersion!, actor.value);
        toast.success('Đã hủy quyết định (99).');
      } catch (e) {
        toast.error(e);
      } finally {
        busy.value = false;
      }
    },
    { message: 'Hủy quyết định ' + row.code + '?' },
  );
}
async function copy(row: EmployeeDecision) {
  if (busy.value) return;
  busy.value = true;
  try {
    const next = await service.copy(row.id, actor.value);
    router.push({ name: 'decision-edit', params: { id: next.id } });
    toast.success('Đã tạo bản sao riêng.');
  } catch (e) {
    toast.error(e);
  } finally {
    busy.value = false;
  }
}
function download() {
  const data = rows.value.map((row) => ({
    id: row.id,
    code: row.code,
    name: row.title,
    status: decisionStatusLabels[row.status],
    type: row.types.join(', '),
    count: row.employeeCount ?? row.changes.length,
    date: decisionDate(row.date),
    effective: decisionDate(row.effectiveDate),
  })) as HrRecord[];
  downloadBudgetWorkbook(
    data,
    ['code', 'name', 'type', 'count', 'date', 'effective', 'status'],
    {
      code: 'Số QĐ',
      name: 'Tên quyết định',
      type: 'Loại',
      count: 'Số NV',
      date: 'Ngày QĐ',
      effective: 'Hiệu lực',
      status: 'Trạng thái',
    },
    'quyet-dinh-nhan-su',
  );
}
</script>
<template>
  <DecisionPage
    title="Danh sách Quyết định Nhân sự"
    screen="Danh sách quyết định"
    subtitle="Quản lý quyết định điều chuyển, bổ nhiệm, điều chỉnh lương, phụ cấp và BHXH."
  >
    <template #actions
      ><AppButton unstyled class="ed-secondary" @click="download"
        ><span class="material-symbols-outlined">download</span>Xuất Excel</AppButton
      ><AppButton
        unstyled
        class="ed-primary"
        :disabled="!canCreate || busy"
        @click="router.push({ name: 'decision-create' })"
        ><span class="material-symbols-outlined">add</span>Tạo quyết định</AppButton
      ></template
    >
    <div class="ed-stack">
      <section class="ed-card grid grid-cols-5 gap-3">
        <label class="ed-field"
          >Số quyết định<input v-model="filters.code" placeholder="VD: QĐ-2026-018" /></label
        ><label class="ed-field"
          >Tên quyết định<input
            v-model="filters.keyword"
            placeholder="Tìm tiêu đề quyết định…" /></label
        ><label class="ed-field"
          >Loại quyết định<select v-model="filters.type">
            <option value="">Tất cả loại</option>
            <option v-for="type in decisionTypes" :key="type">{{ type }}</option>
          </select></label
        ><label class="ed-field"
          >Bộ phận<select v-model="filters.department">
            <option value="">Tất cả bộ phận</option>
            <option v-for="department in departmentCatalog" :key="department">
              {{ department }}
            </option>
          </select></label
        ><label class="ed-field"
          >Trạng thái<select v-model="filters.status">
            <option value="">Tất cả trạng thái</option>
            <option v-for="(label, key) in decisionStatusLabels" :key="key" :value="key">
              {{ label }}
            </option>
          </select></label
        >
      </section>
      <DataTable
        :value="rows"
        data-key="id"
        scrollable
        paginator
        :rows="10"
        :rows-per-page-options="[10, 20, 50]"
        removable-sort
      >
        <Column header="STT" style="width: 55px"
          ><template #body="{ index }">{{ index + 1 }}</template></Column
        >
        <Column field="code" header="Số quyết định" sortable style="min-width: 170px"
          ><template #body="{ data }"
            ><button class="ed-link font-mono" @click="open(data)">
              {{ data.code }}
            </button></template
          ></Column
        >
        <Column field="title" header="Tên quyết định" sortable style="min-width: 260px" />
        <Column header="Loại quyết định" style="min-width: 150px"
          ><template #body="{ data }">{{ data.types.join(', ') }}</template></Column
        >
        <Column header="Số NV"
          ><template #body="{ data }">{{
            data.employeeCount ?? data.changes.length
          }}</template></Column
        >
        <Column field="date" header="Ngày QĐ" sortable
          ><template #body="{ data }">{{ decisionDate(data.date) }}</template></Column
        >
        <Column field="effectiveDate" header="Hiệu lực" sortable
          ><template #body="{ data }">{{ decisionDate(data.effectiveDate) }}</template></Column
        >
        <Column field="creator" header="Người tạo" style="min-width: 160px" />
        <Column field="status" header="Trạng thái" sortable
          ><template #body="{ data }"><DecisionStatus :status="data.status" /></template
        ></Column>
        <Column header="Thao tác" frozen align-frozen="right" style="min-width: 210px"
          ><template #body="{ data }"
            ><div class="ed-actions">
              <AppButton
                unstyled
                class="ed-link"
                :disabled="busy"
                :aria-label="'Xem ' + data.code"
                @click="open(data)"
                ><span class="material-symbols-outlined">visibility</span></AppButton
              ><AppButton
                v-if="can(data, 'edit')"
                unstyled
                class="ed-link"
                :disabled="busy"
                aria-label="Sửa bản nháp"
                @click="router.push({ name: 'decision-edit', params: { id: data.id } })"
                ><span class="material-symbols-outlined">edit</span></AppButton
              ><AppButton
                v-if="can(data, 'delete')"
                unstyled
                class="ed-link"
                :disabled="busy"
                aria-label="Hủy quyết định"
                @click="remove(data)"
                ><span class="material-symbols-outlined">cancel</span></AppButton
              ><AppButton
                v-if="can(data, 'approve')"
                unstyled
                class="ed-link"
                :disabled="busy"
                aria-label="Phê duyệt"
                @click="router.push({ name: 'decision-approvals', query: { id: data.id } })"
                ><span class="material-symbols-outlined">fact_check</span></AppButton
              ><AppButton
                v-if="can(data, 'issue')"
                unstyled
                class="ed-link"
                :disabled="busy"
                aria-label="Ban hành"
                @click="router.push({ name: 'decision-issue', params: { id: data.id } })"
                ><span class="material-symbols-outlined">verified</span></AppButton
              ><AppButton
                v-if="canCreate"
                unstyled
                class="ed-link"
                :disabled="busy"
                aria-label="Sao chép"
                @click="copy(data)"
                ><span class="material-symbols-outlined">content_copy</span></AppButton
              >
            </div></template
          ></Column
        >
        <template #empty>Không có quyết định phù hợp.</template>
      </DataTable>
    </div>
  </DecisionPage>
</template>
