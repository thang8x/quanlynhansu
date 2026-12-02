<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import InputText from 'primevue/inputtext';
import Select from 'primevue/select';
import AppDatePicker from '@/components/common/AppDatePicker.vue';
import AppButton from '@/components/common/AppButton.vue';
import AppDrawer from '@/components/common/AppDrawer.vue';
import ContractDashboard from '@/components/contracts/ContractDashboard.vue';
import ContractInspector from '@/components/contracts/ContractInspector.vue';
import ContractEmployeeTable from '@/components/contracts/ContractEmployeeTable.vue';
import ContractRowsTable from '@/components/contracts/ContractRowsTable.vue';
import { contractService } from '@/services/modules/contract.service';
import { contractApiError } from '@/utils/contract-api';
import { contractStatusLabels } from '@/utils/contract';
import { useContractPermission } from '@/composables/useContractPermission';
import { useContractWorkspace } from '@/composables/useContractWorkspace';
import type {
  ContractDto,
  ContractEmployeeRow,
  ContractDashboardFilter,
} from '@/types/contract-api';
import type { HrRecord } from '@/types/common';
const props = defineProps<{ initialContractId?: string }>();
const route = useRoute(),
  router = useRouter(),
  hasPermission = useContractPermission();
const activeTab = ref<'dashboard' | 'contracts'>(
  props.initialContractId ||
    route.query.contract ||
    route.query.search ||
    route.query.tab === 'contracts'
    ? 'contracts'
    : 'dashboard',
);
const workspaceLoaded = ref(false);
const dashboardRef = ref<InstanceType<typeof ContractDashboard>>();
const workspace = useContractWorkspace(
  () => hasPermission('HOPDONG_VIEW'),
  typeof route.query.search === 'string' ? route.query.search : '',
);
const {
  mode,
  expiringOnly,
  showContracts,
  clearExpiryFilter,
  filters,
  employees,
  contracts,
  page,
  pageSize,
  total,
  loading,
  error,
  filterError,
  department,
  selectDepartment,
  selectedEmployee,
  selectedHistory,
  selectEmployee,
  histories,
  load,
  search,
  reset,
  switchMode,
  changePage,
  sort,
  loadHistory,
  historyPage,
} = workspace;
const catalogs = ref<{
  types: { value: string; label: string }[];
  departments: { value: string; label: string }[];
  positions: { value: string; label: string }[];
}>({ types: [], departments: [], positions: [] });
const loadingOptions = ref(false),
  optionsError = ref('');
let optionsSequence = 0;
async function loadOptions() {
  const request = ++optionsSequence;
  if (!hasPermission('HOPDONG_VIEW')) return;
  loadingOptions.value = true;
  optionsError.value = '';
  try {
    const result = await contractService.getCatalogs();
    if (request === optionsSequence) catalogs.value = result;
  } catch (e) {
    if (request === optionsSequence) optionsError.value = contractApiError(e);
  } finally {
    if (request === optionsSequence) loadingOptions.value = false;
  }
}
function activateTab(tab: 'dashboard' | 'contracts') {
  if (busy.value) return;
  activeTab.value = tab;
  if (tab === 'contracts' && !workspaceLoaded.value && hasPermission('HOPDONG_VIEW')) {
    workspaceLoaded.value = true;
    void load();
    void loadOptions();
  }
}
async function browseDashboard(filter: ContractDashboardFilter) {
  if (busy.value) return;
  activeTab.value = 'contracts';
  if (!workspaceLoaded.value) {
    workspaceLoaded.value = true;
    void loadOptions();
  }
  invalidDates.value = {};
  departmentSearch.value = '';
  await showContracts(filter);
}
function refreshAll() {
  if (activeTab.value === 'dashboard') void dashboardRef.value?.refresh();
  if (workspaceLoaded.value) void workspace.refresh({ statistics: false });
}
const departmentSearch = ref('');
const normalizeSearch = (value: string) =>
  value
    .toLocaleLowerCase('vi')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/đ/g, 'd');
const visibleDepartments = computed(() => {
  const keyword = normalizeSearch(departmentSearch.value.trim());
  return catalogs.value.departments.filter((item) =>
    normalizeSearch(item.label + ' ' + item.value).includes(keyword),
  );
});
function chooseDepartment(code: string) {
  if (!busy.value) return selectDepartment(code);
}
function chooseEmployee(row: ContractEmployeeRow) {
  if (!busy.value) return selectEmployee(row);
}
const statusOptions = Object.entries(contractStatusLabels).map(([value, label]) => ({
  value,
  label,
}));
const dateFilters = [
  { label: 'Ngày ký', from: 'tuNgay', to: 'denNgay' },
  { label: 'Ngày bắt đầu', from: 'ngayBatDauTu', to: 'ngayBatDauDen' },
  { label: 'Ngày kết thúc', from: 'ngayKetThucTu', to: 'ngayKetThucDen' },
] as const;
const invalidDates = ref<Record<string, boolean>>({});
const dateValue = (value: string) => (value ? new Date(value + 'T00:00:00') : null);
function setDate(
  key: (typeof dateFilters)[number]['from'] | (typeof dateFilters)[number]['to'],
  value: unknown,
) {
  filters[key] =
    value instanceof Date && !Number.isNaN(value.getTime())
      ? [
          value.getFullYear(),
          String(value.getMonth() + 1).padStart(2, '0'),
          String(value.getDate()).padStart(2, '0'),
        ].join('-')
      : '';
}
function applySearch() {
  if (Object.values(invalidDates.value).some(Boolean)) {
    filterError.value = 'Vui lòng nhập đầy đủ ngày/tháng/năm hợp lệ.';
    return;
  }
  return search();
}
function resetFilters() {
  invalidDates.value = {};
  departmentSearch.value = '';
  return reset();
}
const visible = ref(false),
  busy = ref(false),
  preview = ref<HrRecord>();
function open(record: Pick<ContractDto, 'id' | 'maNhanVien'>) {
  if (busy.value) return;
  preview.value = { id: record.id, code: '', name: record.maNhanVien, status: '' };
  visible.value = true;
}
function close(value: boolean) {
  if (busy.value) return;
  visible.value = value;
  if (!value && route.query.contract) {
    const query = { ...route.query };
    delete query.contract;
    void router.replace({ path: '/contracts', query });
  }
}
function retryHistory(code: string) {
  const state = histories[code];
  void loadHistory(code, state?.page || 1, state?.pageSize || 10, true);
}
watch(
  () => props.initialContractId || route.query.contract,
  (value) => {
    if (typeof value === 'string' && value) {
      activateTab('contracts');
      open({ id: value, maNhanVien: '' });
    }
  },
  { immediate: true },
);
watch(
  () => route.query.search,
  (value) => {
    filters.keyword = typeof value === 'string' ? value : '';
    activateTab('contracts');
    void search();
  },
);
onBeforeUnmount(() => {
  workspace.dispose();
  ++optionsSequence;
});
if (activeTab.value === 'contracts' && !workspaceLoaded.value) activateTab('contracts');
</script>
<template>
  <section class="contract-workspace">
    <header class="page-heading workspace-heading">
      <div>
        <p class="eyebrow">QUẢN LÝ NHÂN SỰ</p>
        <h1>Hợp đồng lao động</h1>
        <p>Theo dõi tổng quan, thời hạn và lịch sử hợp đồng.</p>
      </div>
      <div class="toolbar-actions">
        <AppButton
          v-if="hasPermission('HOPDONG_VIEW')"
          label="Sắp hết hạn"
          icon="pi pi-clock"
          severity="secondary"
          outlined
          @click="router.push('/contracts/expiry')"
        />
        <AppButton
          v-if="hasPermission('HOPDONG_CREATE')"
          label="Tạo hợp đồng"
          icon="pi pi-plus"
          @click="router.push('/contracts/new')"
        />
      </div>
    </header>
    <p v-if="!hasPermission('HOPDONG_VIEW')" role="alert">Bạn không có quyền xem hợp đồng.</p>
    <template v-else>
      <nav class="module-tabs" role="tablist" aria-label="Phân hệ hợp đồng">
        <button
          id="contract-dashboard-tab"
          type="button"
          role="tab"
          :aria-selected="activeTab === 'dashboard'"
          aria-controls="contract-dashboard-panel"
          :class="{ active: activeTab === 'dashboard' }"
          :disabled="busy"
          @click="activateTab('dashboard')"
        >
          <i class="pi pi-chart-bar" aria-hidden="true" />Dashboard
        </button>
        <button
          id="labor-contracts-tab"
          type="button"
          role="tab"
          :aria-selected="activeTab === 'contracts'"
          aria-controls="labor-contracts-panel"
          :class="{ active: activeTab === 'contracts' }"
          :disabled="busy"
          @click="activateTab('contracts')"
        >
          <i class="pi pi-file" aria-hidden="true" />Hợp đồng lao động
        </button>
      </nav>
      <div
        v-if="activeTab === 'dashboard'"
        id="contract-dashboard-panel"
        role="tabpanel"
        aria-labelledby="contract-dashboard-tab"
      >
        <ContractDashboard ref="dashboardRef" :busy="busy" @view="open" @browse="browseDashboard" />
      </div>
      <div
        v-show="activeTab === 'contracts'"
        id="labor-contracts-panel"
        role="tabpanel"
        aria-labelledby="labor-contracts-tab"
      >
        <div class="contract-browser">
          <aside class="department-sidebar" aria-label="Lọc hợp đồng theo bộ phận">
            <header>
              <span class="department-icon"><i class="pi pi-building" aria-hidden="true" /></span>
              <div>
                <h2>Bộ phận</h2>
                <p>Chọn để lọc danh sách</p>
              </div>
            </header>
            <InputText
              v-model="departmentSearch"
              aria-label="Tìm bộ phận"
              placeholder="Tìm bộ phận..."
              class="department-search"
            />
            <nav aria-label="Danh sách bộ phận">
              <button
                type="button"
                class="department-option all-departments"
                :class="{ active: !department }"
                :aria-pressed="!department"
                :disabled="busy"
                @click="chooseDepartment('')"
              >
                <i class="pi pi-th-large" aria-hidden="true" /><span>Tất cả bộ phận</span
                ><i v-if="!department" class="pi pi-check" aria-hidden="true" />
              </button>
              <p v-if="loadingOptions" class="department-message" role="status">
                <i class="pi pi-spin pi-spinner" aria-hidden="true" /> Đang tải bộ phận...
              </p>
              <div v-else-if="optionsError" class="department-message" role="alert">
                Không tải được danh mục.<AppButton
                  label="Thử lại"
                  text
                  size="small"
                  @click="loadOptions"
                />
              </div>
              <template v-else
                ><button
                  v-for="item in visibleDepartments"
                  :key="item.value"
                  type="button"
                  class="department-option"
                  :class="{ active: department === item.value }"
                  :aria-pressed="department === item.value"
                  :disabled="busy"
                  @click="chooseDepartment(item.value)"
                >
                  <span class="department-code">{{ item.value }}</span
                  ><span>{{ item.label }}</span
                  ><i v-if="department === item.value" class="pi pi-check" aria-hidden="true" />
                </button>
                <p v-if="!visibleDepartments.length" class="department-message">
                  {{ departmentSearch ? 'Không tìm thấy bộ phận.' : 'Chưa có danh mục bộ phận.' }}
                </p></template
              >
            </nav>
            <p class="department-hint">
              Lọc theo bộ phận trên hợp đồng. Áp dụng cho cả hai chế độ.
            </p>
          </aside>
          <div class="workspace-panel">
            <div class="workspace-toolbar">
              <div class="view-switch" role="tablist" aria-label="Chế độ danh sách hợp đồng">
                <button
                  id="employees-tab"
                  type="button"
                  role="tab"
                  :aria-selected="mode === 'employees'"
                  aria-controls="contracts-results"
                  :class="{ selected: mode === 'employees' }"
                  @click="switchMode('employees')"
                >
                  <i class="pi pi-users" aria-hidden="true" />Theo nhân viên
                </button>
                <button
                  id="contracts-tab"
                  type="button"
                  role="tab"
                  :aria-selected="mode === 'contracts'"
                  aria-controls="contracts-results"
                  :class="{ selected: mode === 'contracts' }"
                  @click="switchMode('contracts')"
                >
                  <i class="pi pi-list" aria-hidden="true" />Tất cả hợp đồng
                </button>
              </div>
              <AppButton
                label="Tải lại"
                icon="pi pi-refresh"
                text
                size="small"
                :disabled="loading"
                @click="refreshAll"
              />
            </div>
            <form class="workspace-filters" @submit.prevent="applySearch">
              <div class="primary-filters">
                <label class="keyword-filter"
                  ><span>Tìm kiếm</span
                  ><InputText
                    v-model="filters.keyword"
                    placeholder="Mã nhân viên, họ tên hoặc số hợp đồng"
                /></label>
                <label
                  ><span>Loại hợp đồng</span
                  ><Select
                    v-model="filters.maLoaiHopDong"
                    :options="catalogs.types"
                    option-label="label"
                    option-value="value"
                    placeholder="Tất cả loại hợp đồng"
                    show-clear
                    :loading="loadingOptions"
                /></label>
                <label
                  ><span>Trạng thái hợp đồng</span
                  ><Select
                    v-model="filters.trangThaiHopDong"
                    :options="statusOptions"
                    option-label="label"
                    option-value="value"
                    placeholder="Tất cả trạng thái"
                    show-clear
                /></label>
                <div class="filter-actions">
                  <AppButton type="submit" label="Tìm kiếm" icon="pi pi-search" /><AppButton
                    type="button"
                    label="Xóa lọc"
                    severity="secondary"
                    outlined
                    @click="resetFilters"
                  />
                </div>
              </div>
              <details class="workspace-advanced-filters">
                <summary><i class="pi pi-sliders-h" aria-hidden="true" />Bộ lọc nâng cao</summary>
                <div class="organization-filters">
                  <label
                    ><span>Mã nhân viên chính xác</span
                    ><InputText
                      v-model="filters.maNhanVien"
                      placeholder="Nhập mã nhân viên"
                      maxlength="6"
                  /></label>
                  <label
                    ><span>Chức vụ trên hợp đồng</span
                    ><Select
                      v-model="filters.maChucVu"
                      :options="catalogs.positions"
                      option-label="label"
                      option-value="value"
                      placeholder="Tất cả chức vụ"
                      filter
                      show-clear
                  /></label>
                </div>
                <div class="date-filters">
                  <fieldset v-for="range in dateFilters" :key="range.from">
                    <legend>{{ range.label }}</legend>
                    <label
                      ><span>Từ ngày</span
                      ><AppDatePicker
                        :model-value="dateValue(filters[range.from])"
                        :aria-label="range.label + ' từ ngày'"
                        :invalid="invalidDates[range.from]"
                        @update:model-value="setDate(range.from, $event)"
                        @invalid-change="invalidDates[range.from] = $event" /></label
                    ><span class="range-separator" aria-hidden="true">—</span
                    ><label
                      ><span>Đến ngày</span
                      ><AppDatePicker
                        :model-value="dateValue(filters[range.to])"
                        :aria-label="range.label + ' đến ngày'"
                        :invalid="invalidDates[range.to]"
                        @update:model-value="setDate(range.to, $event)"
                        @invalid-change="invalidDates[range.to] = $event"
                    /></label>
                  </fieldset>
                </div>
              </details>
              <div v-if="optionsError" class="inline-error" role="alert">
                Không tải được danh mục bộ lọc: {{ optionsError
                }}<AppButton label="Thử lại" type="button" text size="small" @click="loadOptions" />
              </div>
              <div v-if="expiringOnly" class="expiry-filter-note">
                <i class="pi pi-clock" aria-hidden="true" /><span
                  >Đang lọc hợp đồng đang hiệu lực, hết hạn trong 30 ngày tới.</span
                ><AppButton label="Bỏ điều kiện" text size="small" @click="clearExpiryFilter" />
              </div>
              <p v-if="filterError" class="inline-error" role="alert">{{ filterError }}</p>
            </form>
            <div class="results-heading">
              <div>
                <h2>
                  {{ mode === 'employees' ? 'Nhân viên có hợp đồng' : 'Danh sách hợp đồng' }}
                  <span class="result-count">{{
                    loading ? '…' : total.toLocaleString('vi-VN')
                  }}</span>
                </h2>
                <p v-if="mode === 'employees'">
                  Chọn một nhân viên để xem danh sách hợp đồng ở bảng bên dưới.
                </p>
                <p v-else>Mỗi hợp đồng là một dòng, bao gồm tất cả trạng thái.</p>
              </div>
            </div>
            <div
              id="contracts-results"
              role="tabpanel"
              :aria-labelledby="mode === 'employees' ? 'employees-tab' : 'contracts-tab'"
              :aria-busy="loading"
            >
              <template v-if="mode === 'employees'">
                <ContractEmployeeTable
                  :items="employees"
                  :selected="selectedEmployee"
                  :total="total"
                  :page="page"
                  :page-size="pageSize"
                  :loading="loading"
                  :error="error"
                  :busy="busy"
                  @page="changePage"
                  @sort="sort"
                  @select="chooseEmployee"
                  @view="open"
                  @retry="load"
                  @reset="resetFilters"
                />
                <section class="selected-contracts" aria-label="Hợp đồng của nhân viên được chọn">
                  <header class="selected-contracts-heading">
                    <div>
                      <h3>
                        Hợp đồng của nhân viên
                        <span v-if="selectedEmployee" class="result-count">{{
                          selectedHistory?.loading
                            ? '…'
                            : (selectedHistory?.total ?? selectedEmployee.soLuongHopDong)
                        }}</span>
                      </h3>
                      <p v-if="selectedEmployee" aria-live="polite">
                        <strong>{{
                          selectedEmployee.tenNhanVien || selectedEmployee.maNhanVien
                        }}</strong>
                        · {{ selectedEmployee.maNhanVien
                        }}<span>Toàn bộ lịch sử hợp đồng của nhân viên.</span>
                      </p>
                      <p v-else>Chọn nhân viên từ bảng phía trên để xem hợp đồng.</p>
                    </div>
                    <AppButton
                      v-if="selectedEmployee"
                      label="Bỏ chọn"
                      severity="secondary"
                      text
                      size="small"
                      :disabled="busy"
                      @click="selectedEmployee = null"
                    />
                  </header>
                  <template v-if="selectedEmployee"
                    ><p
                      v-if="selectedEmployee.coNhieuHopDongHieuLuc"
                      class="overlap-notice"
                      role="alert"
                    >
                      <i class="pi pi-exclamation-triangle" aria-hidden="true" /> Có
                      {{ selectedEmployee.soHopDongHieuLuc }} hợp đồng cùng hiệu lực. Vui lòng kiểm
                      tra các hợp đồng bên dưới.
                    </p>
                    <ContractRowsTable
                      :key="selectedEmployee.maNhanVien"
                      :items="selectedHistory?.items || []"
                      :total="selectedHistory?.total || 0"
                      :page="selectedHistory?.page || 1"
                      :page-size="selectedHistory?.pageSize || 10"
                      :loading="selectedHistory?.loading ?? true"
                      :error="selectedHistory?.error || ''"
                      :busy="busy"
                      @page="historyPage(selectedEmployee.maNhanVien, $event)"
                      @view="open"
                      @retry="retryHistory(selectedEmployee.maNhanVien)"
                  /></template>
                  <div v-else class="employee-selection-empty">
                    <span
                      ><i class="pi pi-user" aria-hidden="true" /><i
                        class="pi pi-arrow-down"
                        aria-hidden="true" /><i class="pi pi-file" aria-hidden="true" /></span
                    ><strong>Chưa chọn nhân viên</strong>
                    <p>Nhấn vào một dòng nhân viên để hiển thị hợp đồng tại đây.</p>
                  </div>
                </section>
              </template>
              <ContractRowsTable
                v-else
                :items="contracts"
                :total="total"
                :page="page"
                :page-size="pageSize"
                :loading="loading"
                :error="error"
                :busy="busy"
                show-employee
                @page="changePage"
                @sort="sort"
                @view="open"
                @retry="load"
                @reset="resetFilters"
              />
            </div>
          </div>
        </div>
      </div>
    </template>
    <AppDrawer
      :visible="visible"
      header="Hợp đồng lao động"
      position="right"
      :style="{ width: '900px', maxWidth: '100vw' }"
      :dismissable="!busy"
      :close-on-escape="!busy"
      :show-close-icon="!busy"
      @update:visible="close"
      ><ContractInspector
        v-if="visible && preview"
        :key="preview.id"
        :record="preview"
        @changed="refreshAll"
        @busy="busy = $event"
    /></AppDrawer>
  </section>
</template>
<style scoped>
.contract-workspace {
  min-width: 0;
}
.workspace-heading {
  margin-bottom: 20px;
}
.workspace-heading h1 {
  font-size: 26px;
  letter-spacing: -0.5px;
}
.workspace-heading p {
  font-size: 13px;
  color: var(--p-surface-500);
}
.workspace-heading .eyebrow {
  font-size: 10px;
  letter-spacing: 1.2px;
  font-weight: 600;
  color: var(--p-primary-600);
  margin-bottom: 6px;
}
.module-tabs {
  display: flex;
  gap: 26px;
  border-bottom: 1px solid var(--p-surface-200);
  margin-bottom: 22px;
  padding-inline: 2px;
}
.module-tabs > button {
  display: flex;
  align-items: center;
  gap: 9px;
  border: 0;
  border-bottom: 3px solid transparent;
  background: none;
  padding: 13px 2px;
  color: var(--p-surface-500);
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  margin-bottom: -1px;
}
.module-tabs > button.active {
  color: var(--p-primary-700);
  border-bottom-color: var(--p-primary-600);
  font-weight: 600;
}
.module-tabs > button:hover {
  color: var(--p-primary-600);
}
.expiry-filter-note {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-top: 12px;
  border: 1px solid var(--p-orange-200);
  background: var(--p-orange-50);
  border-radius: 7px;
  padding: 7px 10px;
  color: var(--p-orange-800);
  font-size: 11px;
}
.expiry-filter-note > span {
  flex: 1;
}
.workspace-panel {
  min-width: 0;
  border: 1px solid var(--p-surface-200);
  border-radius: 12px;
  background: var(--p-surface-0);
  overflow: hidden;
}
.workspace-toolbar {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: center;
  padding: 14px 18px;
  border-bottom: 1px solid var(--p-surface-100);
}
.view-switch {
  display: flex;
  padding: 3px;
  gap: 3px;
  border: 1px solid var(--p-surface-200);
  border-radius: 8px;
  background: var(--p-surface-50);
}
.view-switch button {
  display: flex;
  gap: 8px;
  align-items: center;
  border: 0;
  border-radius: 5px;
  padding: 9px 14px;
  color: var(--p-surface-500);
  font: inherit;
  font-size: 12px;
  font-weight: 500;
  background: transparent;
  cursor: pointer;
}
.view-switch button.selected {
  background: var(--p-surface-0);
  color: var(--p-primary-700);
  box-shadow: 0 1px 4px #0000000d;
}
.workspace-filters {
  padding: 16px 18px;
  border-bottom: 1px solid var(--p-surface-100);
  background: var(--p-surface-50);
}
.primary-filters {
  display: grid;
  grid-template-columns: minmax(210px, 1.3fr) minmax(160px, 1fr) minmax(150px, 1fr);
  gap: 12px;
  align-items: end;
}
label {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
  font-size: 11px;
  font-weight: 500;
  color: var(--p-surface-600);
}
label :deep(.p-inputtext),
label :deep(.p-select) {
  width: 100%;
  font-size: 12px;
  min-width: 0;
  height: 36px;
}
.filter-actions {
  grid-column: 1 / -1;
  display: flex;
  gap: 8px;
}
.workspace-advanced-filters {
  display: block;
  margin-top: 12px;
}
.workspace-advanced-filters summary {
  display: flex;
  gap: 7px;
  align-items: center;
  width: fit-content;
  cursor: pointer;
  color: var(--p-primary-600);
  font-size: 12px;
  list-style: none;
}
.workspace-advanced-filters[open] summary {
  margin-bottom: 14px;
}
.organization-filters {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}
.date-filters {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin-top: 14px;
}
.date-filters fieldset {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: end;
  gap: 8px;
  padding: 12px;
  border: 1px solid var(--p-surface-200);
  border-radius: 8px;
  min-width: 0;
}
.date-filters legend {
  font-size: 11px;
  font-weight: 600;
  color: var(--p-surface-600);
  padding: 0 5px;
}
.date-filters :deep(.app-date-picker) {
  width: 100%;
  min-width: 0;
}
.range-separator {
  padding-bottom: 11px;
  color: var(--p-surface-400);
}
.results-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 14px;
  padding: 17px 18px;
}
.results-heading h2 {
  font-size: 14px;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
}
.result-count {
  font-size: 11px;
  font-weight: 600;
  background: var(--p-primary-50);
  color: var(--p-primary-700);
  padding: 3px 8px;
  border-radius: 5px;
}
.results-heading p {
  font-size: 11px;
  color: var(--p-surface-500);
  margin: 6px 0 0;
}
.statistics-date {
  color: var(--p-surface-400);
  font-size: 11px;
  white-space: nowrap;
}
.inline-error {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--p-red-600);
  font-size: 12px;
  margin: 8px 0;
}
.contract-browser {
  display: grid;
  grid-template-columns: 224px minmax(0, 1fr);
  align-items: start;
  gap: 16px;
}
.department-sidebar {
  border: 1px solid var(--p-surface-200);
  border-radius: 12px;
  background: var(--p-surface-0);
  padding: 16px 12px;
  position: sticky;
  top: 16px;
  min-width: 0;
}
.department-sidebar > header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 4px 16px;
}
.department-icon {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  background: var(--p-primary-50);
  color: var(--p-primary-600);
  border-radius: 9px;
}
.department-sidebar h2 {
  font-size: 14px;
  margin: 0;
}
.department-sidebar header p {
  font-size: 11px;
  color: var(--p-surface-500);
  margin: 4px 0 0;
}
.department-search {
  width: 100%;
  font-size: 12px;
  height: 36px;
  margin-bottom: 12px;
}
.department-sidebar nav {
  display: grid;
  gap: 5px;
  max-height: 540px;
  overflow-y: auto;
}
.department-option {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 10px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  text-align: left;
  font: inherit;
  font-size: 12px;
  color: var(--p-surface-600);
  cursor: pointer;
  min-width: 0;
  width: 100%;
}
.department-option > span:not(.department-code) {
  flex: 1;
  line-height: 1.5;
  overflow-wrap: anywhere;
}
.department-option:hover {
  background: var(--p-surface-50);
}
.department-option.active {
  background: var(--p-primary-50);
  color: var(--p-primary-700);
  font-weight: 600;
}
.department-option > i {
  font-size: 12px;
}
.department-code {
  display: grid;
  place-items: center;
  min-width: 28px;
  height: 25px;
  background: var(--p-surface-100);
  border-radius: 5px;
  font-size: 10px;
  font-weight: 600;
  color: var(--p-surface-500);
}
.department-option.active .department-code {
  background: var(--p-primary-100);
  color: var(--p-primary-700);
}
.department-message,
.department-hint {
  font-size: 11px;
  line-height: 1.6;
  color: var(--p-surface-500);
  padding: 8px;
  margin: 0;
}
.department-hint {
  border-top: 1px solid var(--p-surface-100);
  margin-top: 14px;
  padding-top: 12px;
}
.all-departments {
  margin-bottom: 6px;
}
.selected-contracts {
  border-top: 1px solid var(--p-surface-200);
  padding: 18px;
  background: var(--p-surface-50);
}
.selected-contracts-heading {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
  margin-bottom: 14px;
}
.selected-contracts h3 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  font-size: 14px;
}
.selected-contracts-heading p {
  font-size: 12px;
  margin: 7px 0 0;
  color: var(--p-surface-500);
}
.selected-contracts-heading strong {
  color: var(--p-surface-700);
  font-weight: 600;
}
.selected-contracts-heading p > span {
  display: block;
  margin-top: 5px;
  font-size: 11px;
}
.employee-selection-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 145px;
  border: 1px dashed var(--p-surface-300);
  border-radius: 9px;
  color: var(--p-surface-400);
  text-align: center;
  gap: 10px;
  background: var(--p-surface-0);
}
.employee-selection-empty > span {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 19px;
}
.employee-selection-empty .pi-arrow-down {
  font-size: 11px;
}
.employee-selection-empty strong {
  font-size: 13px;
  font-weight: 500;
  color: var(--p-surface-600);
}
.employee-selection-empty p {
  font-size: 11px;
  margin: 0 12px;
}
.overlap-notice {
  font-size: 12px;
  line-height: 1.6;
  margin: 0 0 12px;
  padding: 10px 12px;
  border: 1px solid var(--p-orange-200);
  border-radius: 7px;
  background: var(--p-orange-50);
  color: var(--p-orange-800);
}
@media (max-width: 1100px) {
  .contract-browser {
    grid-template-columns: 190px minmax(0, 1fr);
    gap: 12px;
  }
  .statistics-date {
    display: none;
  }
}
@media (max-width: 760px) {
  .contract-browser {
    grid-template-columns: minmax(0, 1fr);
  }
  .department-sidebar {
    position: static;
  }
  .department-sidebar nav {
    max-height: 180px;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .all-departments {
    grid-column: 1/-1;
  }
  .department-hint {
    margin-top: 8px;
  }
  .selected-contracts {
    padding: 14px;
  }
}
@media (max-width: 1200px) {
  .date-filters {
    grid-template-columns: 1fr;
  }
  .date-filters fieldset {
    grid-template-columns: 1fr auto 1fr;
  }
  .primary-filters {
    grid-template-columns: 1fr 1fr;
  }
  .keyword-filter {
    grid-column: 1/-1;
  }
}
@media (max-width: 760px) {
  .contract-kpis {
    grid-template-columns: 1fr 1fr;
  }
  .organization-filters {
    grid-template-columns: 1fr;
  }
  .results-heading {
    align-items: flex-start;
    flex-direction: column;
  }
  .workspace-toolbar {
    padding: 12px;
  }
  .view-switch button {
    padding: 8px 10px;
  }
  .primary-filters {
    grid-template-columns: 1fr;
  }
  .keyword-filter {
    grid-column: auto;
  }
  .filter-actions {
    flex-wrap: wrap;
  }
}
@media (max-width: 480px) {
  .contract-kpis {
    grid-template-columns: 1fr;
  }
}
</style>
