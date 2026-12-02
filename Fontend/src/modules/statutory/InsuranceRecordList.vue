<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import AppButton from '@/components/common/AppButton.vue';
import { usePermission } from '@/composables/usePermission';
import InsuranceRecordDrawer from './InsuranceRecordDrawer.vue';
import { dateLabel, recordStatuses, type InsuranceRecord } from './insurance-records';
import {
  allInsuranceRecords,
  listInsuranceRecords,
  recordError,
} from './insurance-records.service';
import './insurance-records.css';

const route = useRoute();
const router = useRouter();
const permission = usePermission();
const manage = computed(() => permission.can('insurance', 'manage-records'));
const drawer = ref<{
  mode: 'view' | 'issue' | 'close' | 'delete' | 'print';
  record: InsuranceRecord;
}>();
const notice = ref(
  route.query.saved === 'created'
    ? 'Đã lập tờ khai BHXH.'
    : route.query.saved === 'updated'
      ? 'Đã cập nhật tờ khai BHXH.'
      : '',
);
const filtersOpen = ref(false);
const department = ref('');
const position = ref('');
const status = ref('');
const page = ref(1);
const pageSize = 20;
const refresh = ref(0);
const serverPage = ref<Awaited<ReturnType<typeof listInsuranceRecords>>>();
const serverLoading = ref(true);
const serverError = ref('');
const filterRecords = ref<InsuranceRecord[]>([]);
const filtersLoading = ref(false);
const filterError = ref('');
const active = computed(() => !!(department.value || position.value || status.value));
const filtered = computed(() =>
  filterRecords.value.filter(
    (record) =>
      (!department.value || record.maBoPhan === department.value) &&
      (!position.value || record.maChucVu === position.value) &&
      (!status.value || record.trangThaiSo === status.value),
  ),
);
const total = computed(() =>
  active.value ? filtered.value.length : (serverPage.value?.totalRecords ?? 0),
);
const pages = computed(() => Math.max(1, Math.ceil(total.value / pageSize)));
const rows = computed(() =>
  active.value
    ? filtered.value.slice((page.value - 1) * pageSize, page.value * pageSize)
    : (serverPage.value?.items ?? []),
);
const loading = computed(() => (active.value ? filtersLoading.value : serverLoading.value));
const error = computed(() => (active.value ? filterError.value : serverError.value));
const options = (code: 'maBoPhan' | 'maChucVu', name: 'tenBoPhan' | 'tenChucVu') => {
  const values = new Map<string, string>();
  for (const row of filterRecords.value) {
    const key = row[code];
    if (key) values.set(key, row[name] || key);
  }
  return [...values].sort((left, right) => left[1].localeCompare(right[1], 'vi'));
};
const departments = computed(() => options('maBoPhan', 'tenBoPhan'));
const positions = computed(() => options('maChucVu', 'tenChucVu'));
const statuses = computed(() =>
  [
    ...new Set([
      ...Object.keys(recordStatuses),
      ...filterRecords.value.map((row) => row.trangThaiSo),
    ]),
  ].filter(Boolean),
);

watch(
  [department, position, status],
  () => {
    page.value = 1;
  },
  { flush: 'sync' },
);
watch(
  [page, refresh, active],
  async ([index, , filteredMode], _, onCleanup) => {
    if (filteredMode) return;
    const controller = new AbortController();
    onCleanup(() => controller.abort());
    serverLoading.value = true;
    serverError.value = '';
    try {
      const result = await listInsuranceRecords(index, pageSize, controller.signal);
      if (controller.signal.aborted) return;
      const lastPage = Math.max(1, Math.ceil(result.totalRecords / pageSize));
      if (index > lastPage) page.value = lastPage;
      else serverPage.value = result;
    } catch (cause) {
      if (!controller.signal.aborted)
        serverError.value = recordError(cause, 'Không thể tải danh sách hồ sơ BHXH.');
    } finally {
      if (!controller.signal.aborted && page.value === index) serverLoading.value = false;
    }
  },
  { immediate: true },
);

watch([filtersOpen, refresh], async ([open], _, onCleanup) => {
  if (!open) {
    filterRecords.value = [];
    filtersLoading.value = false;
    return;
  }
  const controller = new AbortController();
  onCleanup(() => controller.abort());
  filtersLoading.value = true;
  filterError.value = '';
  try {
    const records = await allInsuranceRecords(controller.signal);
    if (controller.signal.aborted) return;
    filterRecords.value = records;
    if (active.value && page.value > pages.value) page.value = pages.value;
  } catch (cause) {
    if (!controller.signal.aborted)
      filterError.value = recordError(cause, 'Không thể tải dữ liệu bộ lọc.');
  } finally {
    if (!controller.signal.aborted) filtersLoading.value = false;
  }
});

function clearFilters() {
  department.value = '';
  position.value = '';
  status.value = '';
}

function toggleFilters() {
  if (filtersOpen.value) clearFilters();
  filtersOpen.value = !filtersOpen.value;
}

function changed(message: string) {
  drawer.value = undefined;
  notice.value = message;
  refresh.value++;
}

function edit(row: InsuranceRecord) {
  void router.push({
    name: 'insurance-declaration-edit',
    params: { maNV: row.maNV },
    query: active.value ? {} : { page: page.value },
  });
}
</script>

<template>
  <section
    class="bhxh-workspace"
    aria-labelledby="bhxh-record-list"
  >
    <RouterLink
      :to="{ name: 'statutory-home', query: { section: 'insurance' } }"
      class="bhxh-back"
    >
      <i
        class="pi pi-arrow-left"
        aria-hidden="true"
      /> BHXH &amp; Thuế TNCN
    </RouterLink>
    <header class="bhxh-heading">
      <div>
        <span class="bhxh-eyebrow">Bảo hiểm xã hội</span>
        <h1 id="bhxh-record-list">
          Hồ sơ bảo hiểm xã hội
        </h1>
        <p>Quản lý tờ khai tham gia, cấp sổ và chốt sổ bảo hiểm của nhân viên.</p>
      </div>
      <AppButton
        v-if="manage"
        label="Lập tờ khai"
        icon="pi pi-plus"
        @click="router.push({ name: 'insurance-declaration-create' })"
      />
    </header>
    <p
      v-if="notice"
      class="bhxh-notice"
      role="status"
    >
      <i
        class="pi pi-check-circle"
        aria-hidden="true"
      /> {{ notice }}
    </p>
    <section
      class="bhxh-card"
      aria-labelledby="bhxh-list-title"
      :aria-busy="loading"
    >
      <div class="bhxh-list-toolbar">
        <div>
          <h2 id="bhxh-list-title">
            Danh sách hồ sơ
          </h2>
          <p v-if="!loading && !error">
            {{ total }} hồ sơ{{ active ? ' phù hợp' : '' }}
          </p>
        </div>
        <div class="bhxh-toolbar-actions">
          <AppButton
            icon="pi pi-filter"
            label="Bộ lọc"
            outlined
            :aria-expanded="filtersOpen"
            aria-controls="bhxh-filters"
            @click="toggleFilters"
          />
          <AppButton
            icon="pi pi-refresh"
            aria-label="Tải lại danh sách"
            title="Tải lại danh sách"
            severity="secondary"
            outlined
            :disabled="loading"
            @click="refresh++"
          />
        </div>
      </div>
      <div
        v-if="filtersOpen"
        id="bhxh-filters"
        class="bhxh-filters"
      >
        <p
          v-if="filtersLoading"
          role="status"
        >
          Đang tải dữ liệu bộ lọc…
        </p>
        <p
          v-else-if="filterError"
          role="alert"
          class="bhxh-error"
        >
          {{ filterError }}
        </p>
        <fieldset :disabled="filtersLoading || !!filterError">
          <legend class="sr-only">
            Lọc hồ sơ BHXH
          </legend>
          <label>Bộ phận
            <select v-model="department">
              <option value="">Tất cả bộ phận</option>
              <option
                v-if="department && !departments.some(([code]) => code === department)"
                :value="department"
              >
                {{ department }}
              </option>
              <option
                v-for="[code, name] in departments"
                :key="code"
                :value="code"
              >
                {{ name }}
              </option>
            </select>
          </label>
          <label>Chức vụ
            <select v-model="position">
              <option value="">Tất cả chức vụ</option>
              <option
                v-if="position && !positions.some(([code]) => code === position)"
                :value="position"
              >
                {{ position }}
              </option>
              <option
                v-for="[code, name] in positions"
                :key="code"
                :value="code"
              >
                {{ name }}
              </option>
            </select>
          </label>
          <label>Trạng thái sổ
            <select v-model="status">
              <option value="">Tất cả trạng thái</option>
              <option
                v-if="status && !statuses.includes(status)"
                :value="status"
              >
                {{ status }}
              </option>
              <option
                v-for="code in statuses"
                :key="code"
                :value="code"
              >
                {{ recordStatuses[code] || code }}
              </option>
            </select>
          </label>
        </fieldset>
        <AppButton
          v-if="active"
          label="Xóa bộ lọc"
          severity="secondary"
          text
          @click="clearFilters"
        />
        <AppButton
          v-if="filterError && !active"
          label="Thử lại bộ lọc"
          outlined
          @click="refresh++"
        />
      </div>
      <p
        v-if="loading"
        class="bhxh-state"
        role="status"
      >
        Đang tải hồ sơ…
      </p>
      <div
        v-else-if="error"
        class="bhxh-state"
      >
        <p role="alert">
          {{ error }}
        </p>
        <AppButton
          label="Thử lại"
          icon="pi pi-refresh"
          outlined
          @click="refresh++"
        />
      </div>
      <div
        v-else-if="!rows.length"
        class="bhxh-state"
      >
        <i
          class="pi pi-inbox"
          aria-hidden="true"
        />
        <p>
          {{ active ? 'Không có hồ sơ phù hợp với bộ lọc.' : 'Chưa có hồ sơ bảo hiểm xã hội.' }}
        </p>
      </div>
      <div
        v-else
        class="bhxh-table-scroll"
        tabindex="0"
        role="region"
        aria-label="Bảng hồ sơ bảo hiểm xã hội"
      >
        <table class="bhxh-table">
          <thead>
            <tr>
              <th scope="col">
                Nhân viên
              </th>
              <th scope="col">
                Bộ phận / Chức vụ
              </th>
              <th scope="col">
                Số sổ BHXH / Mã thẻ BHYT
              </th>
              <th scope="col">
                Trạng thái sổ
              </th>
              <th scope="col">
                Ngày lập tờ khai
              </th>
              <th scope="col">
                Ngày cấp / Chốt sổ
              </th>
              <th scope="col">
                Thao tác
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="row in rows"
              :key="row.maNV"
            >
              <th scope="row">
                <button
                  type="button"
                  class="bhxh-record-link"
                  @click="drawer = { mode: 'view', record: row }"
                >
                  {{ row.hoTen || row.maNV }}
                </button>
                <small>{{ row.maNV
                }}<template v-if="row.ngaySinh"> · {{ dateLabel(row.ngaySinh) }}</template></small>
              </th>
              <td>
                {{ row.tenBoPhan || row.maBoPhan || '—'
                }}<small>{{ row.tenChucVu || row.maChucVu || '—' }}</small>
              </td>
              <td>
                {{ row.soSoBHXH || '—' }}<small>{{ row.maTheBHYT || '—' }}</small>
              </td>
              <td>
                <span
                  class="bhxh-badge"
                  :data-status="row.trangThaiSo"
                >{{
                  recordStatuses[row.trangThaiSo] || row.trangThaiSo || '—'
                }}</span>
              </td>
              <td>{{ dateLabel(row.ngayLapToKhai) }}</td>
              <td>
                {{ dateLabel(row.ngayCapSo) }}<small>{{ dateLabel(row.ngayChotSoBHXH) }}</small>
              </td>
              <td>
                <div class="bhxh-row-actions">
                  <AppButton
                    v-if="manage"
                    icon="pi pi-pencil"
                    title="Sửa tờ khai"
                    :aria-label="`Sửa tờ khai ${row.maNV}`"
                    size="small"
                    text
                    @click="edit(row)"
                  />
                  <AppButton
                    v-if="manage"
                    icon="pi pi-book"
                    title="Cấp sổ"
                    :aria-label="`Cấp sổ ${row.maNV}`"
                    size="small"
                    text
                    @click="drawer = { mode: 'issue', record: row }"
                  />
                  <AppButton
                    v-if="manage"
                    icon="pi pi-lock"
                    title="Chốt sổ"
                    :aria-label="`Chốt sổ ${row.maNV}`"
                    size="small"
                    text
                    @click="drawer = { mode: 'close', record: row }"
                  />
                  <AppButton
                    icon="pi pi-print"
                    title="In tờ khai"
                    :aria-label="`In tờ khai ${row.maNV}`"
                    size="small"
                    text
                    @click="drawer = { mode: 'print', record: row }"
                  />
                  <AppButton
                    v-if="manage"
                    icon="pi pi-trash"
                    title="Xóa hồ sơ"
                    :aria-label="`Xóa hồ sơ ${row.maNV}`"
                    size="small"
                    severity="danger"
                    text
                    @click="drawer = { mode: 'delete', record: row }"
                  />
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <nav
        v-if="total > pageSize"
        class="bhxh-pagination"
        aria-label="Phân trang hồ sơ"
      >
        <AppButton
          icon="pi pi-chevron-left"
          aria-label="Trang trước"
          text
          :disabled="loading || page <= 1"
          @click="page--"
        />
        <span>Trang {{ page }} / {{ pages }}</span>
        <AppButton
          icon="pi pi-chevron-right"
          aria-label="Trang sau"
          text
          :disabled="loading || page >= pages"
          @click="page++"
        />
      </nav>
    </section>
    <InsuranceRecordDrawer
      v-if="drawer"
      v-bind="drawer"
      @dismiss="drawer = undefined"
      @changed="changed"
    />
  </section>
</template>
