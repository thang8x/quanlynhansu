<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import Tabs from 'primevue/tabs';
import TabList from 'primevue/tablist';
import Tab from 'primevue/tab';
import TabPanels from 'primevue/tabpanels';
import TabPanel from 'primevue/tabpanel';
import DataTable, { type DataTablePageEvent } from 'primevue/datatable';
import Column from 'primevue/column';
import Dialog from 'primevue/dialog';
import AppButton from '@/components/common/AppButton.vue';
import AppInput from '@/components/common/AppInput.vue';
import AppSelect from '@/components/common/AppSelect.vue';
import { usePermission } from '@/composables/usePermission';
import {
  getScheduleDepartments,
  type ScheduleDepartment,
} from '@/services/modules/schedule-shift.service';
import InsuranceMovementTypes from './InsuranceMovementTypes.vue';
import { dateLabel } from './insurance-records';
import type { Movement, MovementType } from './insurance-movements';
import {
  deleteMovement,
  listFilteredMovements,
  listMovements,
  listMovementTypes,
  movementError,
} from './insurance-movements.service';
import './insurance-records.css';
import './insurance-movements.css';

const route = useRoute();
const router = useRouter();
const { can } = usePermission();
const canManage = computed(() => can('insurance', 'manage-records'));
const tab = computed(() => (route.query.tab === 'types' ? 'types' : 'movements'));
const queryText = (name: string) => {
  const value = route.query[name];
  return typeof value === 'string' ? value : '';
};
const draft = ref({
  type: queryText('type'),
  department: queryText('department'),
  month: queryText('month'),
});
const criteria = computed(() => ({
  type: queryText('type'),
  department: queryText('department'),
  month: queryText('month'),
}));
const filteredLocally = computed(() => !!(criteria.value.department || criteria.value.month));
const rows = ref<Movement[]>([]);
const first = ref(0);
const pageSize = 20;
const total = ref(0);
const loading = ref(false);
const error = ref('');
const reload = ref(0);
const types = ref<MovementType[]>([]);
const typeNames = computed(
  () => new Map(types.value.map((item) => [item.maLoaiBienDong, item.tenLoaiBienDong])),
);
const typeLoading = ref(false);
const typeError = ref('');
const reloadTypes = ref(0);
const departments = ref<ScheduleDepartment[]>([]);
const departmentOptions = computed(() => {
  const code = draft.value.department;
  const options = departments.value.map((item) => ({ value: item.code, label: item.name }));
  return code && !options.some((option) => option.value === code)
    ? [{ value: code, label: code }, ...options]
    : options;
});
const typeOptions = computed(() => {
  const code = draft.value.type;
  const options = types.value.map((item) => ({
    value: item.maLoaiBienDong,
    label: item.tenLoaiBienDong,
  }));
  return code && !typeNames.value.has(code) ? [{ value: code, label: code }, ...options] : options;
});
const departmentLoading = ref(false);
const departmentError = ref(false);
const removing = ref<Movement>();
const removingBusy = ref(false);
const removeError = ref('');
const notice = ref('');

function setTab(value: string | number) {
  void router.replace({ query: { ...route.query, tab: value === 'types' ? 'types' : undefined } });
}

function applyFilters(clear = false) {
  if (clear) draft.value = { type: '', department: '', month: '' };
  first.value = 0;
  void router.replace({
    query: {
      ...route.query,
      type: draft.value.type || undefined,
      department: draft.value.department || undefined,
      month: draft.value.month || undefined,
      saved: undefined,
    },
  });
}

async function loadDepartments() {
  departmentLoading.value = true;
  departmentError.value = false;
  try {
    departments.value = await getScheduleDepartments();
  } catch {
    departmentError.value = true;
  } finally {
    departmentLoading.value = false;
  }
}
onMounted(loadDepartments);

watch(
  reloadTypes,
  async (_, __, onCleanup) => {
    const request = new AbortController();
    onCleanup(() => request.abort());
    typeLoading.value = true;
    typeError.value = '';
    try {
      const result = await listMovementTypes(request.signal);
      if (!request.signal.aborted) types.value = result;
    } catch (cause) {
      if (!request.signal.aborted)
        typeError.value = movementError(cause, 'Không thể tải danh mục loại biến động.');
    } finally {
      if (!request.signal.aborted) typeLoading.value = false;
    }
  },
  { immediate: true },
);

watch(
  [() => criteria.value.type, () => criteria.value.department, () => criteria.value.month],
  ([type, department, month]) => {
    draft.value = { type, department, month };
    first.value = 0;
  },
);

const serverPage = computed(() =>
  filteredLocally.value ? 1 : Math.floor(first.value / pageSize) + 1,
);
watch(
  [
    () => criteria.value.type,
    () => criteria.value.department,
    () => criteria.value.month,
    serverPage,
    reload,
  ],
  async ([type, department, month, page], _, onCleanup) => {
    const request = new AbortController();
    onCleanup(() => request.abort());
    loading.value = true;
    error.value = '';
    try {
      if (department || month) {
        const result = await listFilteredMovements({ type, department, month }, request.signal);
        if (request.signal.aborted) return;
        rows.value = result;
        total.value = result.length;
      } else {
        const result = await listMovements(type, page, pageSize, request.signal);
        if (request.signal.aborted) return;
        if (!result.items.length && page > 1) {
          first.value = Math.max(0, (result.totalPages - 1) * pageSize);
          return;
        }
        rows.value = result.items;
        total.value = result.totalRecords;
      }
    } catch (cause) {
      if (!request.signal.aborted)
        error.value = movementError(cause, 'Không thể tải danh sách biến động.');
    } finally {
      if (!request.signal.aborted) loading.value = false;
    }
  },
  { immediate: true },
);

function updatePage(event: DataTablePageEvent) {
  first.value = event.first;
}

function upsertType(item: MovementType) {
  types.value = [
    ...types.value.filter((type) => type.maLoaiBienDong !== item.maLoaiBienDong),
    item,
  ].sort((a, b) => a.thuTu - b.thuTu || a.maLoaiBienDong.localeCompare(b.maLoaiBienDong));
}

function removeType(code: string) {
  types.value = types.value.filter((item) => item.maLoaiBienDong !== code);
  if (criteria.value.type === code) {
    draft.value.type = '';
    applyFilters();
  }
}

async function remove() {
  if (removingBusy.value || !removing.value || !canManage.value) return;
  removingBusy.value = true;
  removeError.value = '';
  notice.value = '';
  try {
    await deleteMovement(removing.value.maBienDong);
    if (rows.value.length === 1 && first.value > 0 && !filteredLocally.value)
      first.value -= pageSize;
    if (filteredLocally.value && total.value - 1 <= first.value) first.value = 0;
    removing.value = undefined;
    notice.value = 'Đã xóa biến động BHXH.';
    reload.value++;
  } catch (cause) {
    removeError.value = movementError(cause, 'Không thể xóa biến động BHXH. Vui lòng thử lại.');
  } finally {
    removingBusy.value = false;
  }
}

const editQuery = computed(() => ({
  type: criteria.value.type || undefined,
  department: criteria.value.department || undefined,
  month: criteria.value.month || undefined,
}));
</script>

<template>
  <section class="bhxh-workspace movement-controls">
    <RouterLink
      class="bhxh-back"
      :to="{ name: 'statutory-home', query: { section: 'insurance' } }"
    >
      <i
        class="pi pi-arrow-left"
        aria-hidden="true"
      /> BHXH &amp; Thuế TNCN
    </RouterLink>
    <header class="bhxh-heading">
      <div>
        <span class="bhxh-eyebrow">Bảo hiểm xã hội</span>
        <h1>Biến động BHXH</h1>
        <p>Theo dõi biến động của nhân viên và quản lý danh mục loại biến động.</p>
      </div>
    </header>
    <Tabs
      class="movement-tabs"
      :value="tab"
      @update:value="setTab"
    >
      <TabList>
        <Tab value="movements">
          Biến động bảo hiểm xã hội
        </Tab>
        <Tab value="types">
          Danh mục loại biến động
        </Tab>
      </TabList>
      <TabPanels>
        <TabPanel value="movements">
          <section class="bhxh-card">
            <header class="bhxh-list-toolbar">
              <div>
                <h2>Danh sách biến động</h2>
                <p>Lọc theo tháng bắt đầu, bộ phận hoặc loại biến động.</p>
              </div>
              <AppButton
                v-if="canManage"
                :as="RouterLink"
                :to="{ name: 'insurance-movement-create', query: editQuery }"
                label="Thêm biến động"
                icon="pi pi-plus"
              />
            </header>
            <form
              class="bhxh-filters"
              @submit.prevent="applyFilters()"
            >
              <fieldset>
                <label>Tháng bắt đầu <AppInput
                  v-model="draft.month"
                  type="month"
                /></label>
                <div class="movement-field">
                  <label
                    id="movement-filter-department-label"
                    for="movement-filter-department"
                  >Bộ phận</label>
                  <AppSelect
                    :model-value="draft.department || null"
                    input-id="movement-filter-department"
                    aria-labelledby="movement-filter-department-label"
                    :options="departmentOptions"
                    option-label="label"
                    option-value="value"
                    placeholder="Tất cả bộ phận"
                    :loading="departmentLoading"
                    :disabled="departmentLoading || departmentError"
                    show-clear
                    filter
                    @update:model-value="draft.department = $event ?? ''"
                  />
                </div>
                <div class="movement-field">
                  <label
                    id="movement-filter-type-label"
                    for="movement-filter-type"
                  >Loại biến động</label>
                  <AppSelect
                    :model-value="draft.type || null"
                    input-id="movement-filter-type"
                    aria-labelledby="movement-filter-type-label"
                    :options="typeOptions"
                    option-label="label"
                    option-value="value"
                    placeholder="Tất cả loại"
                    :loading="typeLoading"
                    :disabled="typeLoading || !!typeError"
                    show-clear
                    filter
                    @update:model-value="draft.type = $event ?? ''"
                  />
                </div>
              </fieldset>
              <div class="bhxh-form-footer">
                <AppButton
                  type="button"
                  label="Xóa bộ lọc"
                  text
                  @click="applyFilters(true)"
                />
                <AppButton
                  type="submit"
                  label="Lọc"
                  icon="pi pi-filter"
                  outlined
                />
              </div>
              <p
                v-if="departmentError"
                class="bhxh-error"
                role="alert"
              >
                Không thể tải bộ phận.
                <AppButton
                  type="button"
                  label="Thử lại"
                  text
                  @click="loadDepartments"
                />
              </p>
              <p
                v-if="typeError"
                class="bhxh-error"
                role="alert"
              >
                {{ typeError }}
                <AppButton
                  type="button"
                  label="Thử lại"
                  text
                  @click="reloadTypes++"
                />
              </p>
            </form>
            <p
              v-if="notice || route.query.saved"
              class="bhxh-notice"
              role="status"
            >
              {{
                notice ||
                  (route.query.saved === 'created'
                    ? 'Đã thêm biến động BHXH.'
                    : 'Đã cập nhật biến động BHXH.')
              }}
            </p>
            <div
              v-if="error"
              class="bhxh-state"
            >
              <p
                class="bhxh-error"
                role="alert"
              >
                {{ error }}
              </p>
              <AppButton
                label="Thử lại"
                outlined
                @click="reload++"
              />
            </div>
            <DataTable
              v-else
              class="movement-table"
              :value="rows"
              :loading="loading"
              data-key="maBienDong"
              paginator
              :lazy="!filteredLocally"
              :first="first"
              :rows="pageSize"
              :total-records="total"
              scrollable
              @page="updatePage"
            >
              <template #empty>
                Không có biến động phù hợp.
              </template>
              <Column
                field="maNV"
                header="Mã NV"
              />
              <Column
                field="hoTen"
                header="Họ và tên"
              />
              <Column header="Bộ phận">
                <template #body="{ data }">
                  {{ data.tenBoPhan || data.maBoPhan || '—' }}
                </template>
              </Column>
              <Column header="Loại biến động">
                <template #body="{ data }">
                  {{ typeNames.get(data.maLoaiBienDong) || data.loaiBienDong }}
                </template>
              </Column>
              <Column
                field="thangNam"
                header="Kỳ kê khai"
              />
              <Column header="Ngày áp dụng">
                <template #body="{ data }">
                  {{ dateLabel(data.ngayApDung) }}
                </template>
              </Column>
              <Column
                field="trangThai"
                header="Trạng thái"
              />
              <Column
                v-if="canManage"
                header="Thao tác"
              >
                <template #body="{ data }">
                  <div class="bhxh-row-actions">
                    <AppButton
                      :as="RouterLink"
                      :to="{
                        name: 'insurance-movement-edit',
                        params: { id: data.maBienDong },
                        query: editQuery,
                      }"
                      label="Sửa"
                      icon="pi pi-pencil"
                      text
                      size="small"
                    />
                    <AppButton
                      label="Xóa"
                      icon="pi pi-trash"
                      severity="danger"
                      text
                      size="small"
                      @click="
                        removeError = '';
                        removing = data;
                      "
                    />
                  </div>
                </template>
              </Column>
            </DataTable>
          </section>
        </TabPanel>
        <TabPanel value="types">
          <InsuranceMovementTypes
            :items="types"
            :loading="typeLoading"
            :load-error="typeError"
            :can-manage="canManage"
            @saved="upsertType"
            @removed="removeType"
            @retry="reloadTypes++"
          />
        </TabPanel>
      </TabPanels>
    </Tabs>
    <Dialog
      class="movement-controls"
      :visible="!!removing"
      header="Xóa biến động BHXH"
      :closable="!removingBusy"
      :close-on-escape="!removingBusy"
      modal
      :style="{ width: 'min(92vw, 32rem)' }"
      @update:visible="!$event && !removingBusy && (removing = undefined)"
    >
      <p>
        Xóa biến động kỳ <strong>{{ removing?.thangNam }}</strong> của nhân viên
        <strong>{{ removing?.hoTen || removing?.maNV }}</strong>?
      </p>
      <p
        v-if="removeError"
        class="bhxh-error"
        role="alert"
      >
        {{ removeError }}
      </p>
      <template #footer>
        <AppButton
          label="Hủy"
          outlined
          :disabled="removingBusy"
          @click="removing = undefined"
        />
        <AppButton
          label="Xóa"
          severity="danger"
          :loading="removingBusy"
          @click="remove"
        />
      </template>
    </Dialog>
  </section>
</template>
