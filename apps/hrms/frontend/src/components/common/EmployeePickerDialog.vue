<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import Dialog from 'primevue/dialog';
import AppButton from './AppButton.vue';
import AppInput from './AppInput.vue';
import { employeeService } from '@/services/modules/employee.service';
import type { EmployeeDto } from '@/types/employee.type';

const props = defineProps<{ selectedCode?: string }>();
const emit = defineEmits<{ close: []; select: [EmployeeDto] }>();
const keyword = ref('');
const items = ref<EmployeeDto[]>([]);
const selected = ref<EmployeeDto>();
const loading = ref(false);
const error = ref('');
const page = ref(1);
const pageSize = 10;
const pageCount = computed(() => Math.max(1, Math.ceil(items.value.length / pageSize)));
const rows = computed(() => items.value.slice((page.value - 1) * pageSize, page.value * pageSize));
let request = 0;

async function load() {
  const version = ++request;
  loading.value = true;
  error.value = '';
  selected.value = undefined;
  page.value = 1;
  try {
    const result = await employeeService.list(keyword.value);
    if (version !== request) return;
    items.value = result;
    selected.value = result.find((item) => item.maNhanVien === props.selectedCode);
    if (selected.value) page.value = Math.floor(result.indexOf(selected.value) / pageSize) + 1;
  } catch {
    if (version === request) error.value = 'Không thể tải danh sách nhân viên. Vui lòng thử lại.';
  } finally {
    if (version === request) loading.value = false;
  }
}

function confirm() {
  if (selected.value && !loading.value) emit('select', selected.value);
}

function birthDate(value: string | number | null) {
  return value ? String(value).slice(0, 10).split('-').reverse().join('/') : '—';
}

onMounted(load);
onUnmounted(() => {
  request++;
});
</script>

<template>
  <Dialog
    :visible="true"
    header="Chọn nhân viên"
    modal
    :draggable="false"
    :style="{ width: '820px', maxWidth: 'calc(100vw - 24px)' }"
    @update:visible="!$event && emit('close')"
  >
    <form
      class="employee-picker-search"
      @submit.prevent="load"
    >
      <label for="employee-picker-keyword">Tìm theo mã hoặc họ tên</label>
      <div>
        <AppInput
          id="employee-picker-keyword"
          v-model="keyword"
          type="search"
          autofocus
          placeholder="Nhập mã hoặc họ tên nhân viên"
        />
        <AppButton
          type="submit"
          label="Tìm kiếm"
          icon="pi pi-search"
          :loading="loading"
        />
      </div>
    </form>
    <p
      v-if="loading"
      role="status"
    >
      Đang tải nhân viên…
    </p>
    <p
      v-else-if="error"
      role="alert"
    >
      {{ error }}
    </p>
    <p v-else-if="!items.length">
      Không tìm thấy nhân viên phù hợp.
    </p>
    <template v-else>
      <div
        class="employee-picker-table"
        tabindex="0"
        role="region"
        aria-label="Danh sách nhân viên"
      >
        <table>
          <thead>
            <tr>
              <th scope="col">
                Chọn
              </th>
              <th scope="col">
                Mã nhân viên
              </th>
              <th scope="col">
                Họ và tên
              </th>
              <th scope="col">
                Bộ phận
              </th>
              <th scope="col">
                Chức vụ
              </th>
              <th scope="col">
                Ngày sinh
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="row in rows"
              :key="row.maNhanVien"
              :class="{ selected: selected?.maNhanVien === row.maNhanVien }"
            >
              <td>
                <input
                  v-model="selected"
                  type="radio"
                  name="picked-employee"
                  :value="row"
                  :aria-label="`Chọn ${row.hoTen || row.maNhanVien}, mã ${row.maNhanVien}`"
                >
              </td>
              <td>{{ row.maNhanVien }}</td>
              <th scope="row">
                {{ row.hoTen || '—' }}
              </th>
              <td>{{ row.tenBoPhan || row.maBoPhan || '—' }}</td>
              <td>{{ row.tenChucVu || row.maChucVu || '—' }}</td>
              <td>{{ birthDate(row.ngaySinh) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <nav
        class="employee-picker-pages"
        aria-label="Phân trang nhân viên"
      >
        <span>{{ items.length }} nhân viên</span>
        <AppButton
          icon="pi pi-chevron-left"
          aria-label="Trang trước"
          text
          :disabled="page <= 1"
          @click="page--"
        />
        <span>Trang {{ page }} / {{ pageCount }}</span>
        <AppButton
          icon="pi pi-chevron-right"
          aria-label="Trang sau"
          text
          :disabled="page >= pageCount"
          @click="page++"
        />
      </nav>
    </template>
    <template #footer>
      <span
        v-if="selected"
        class="employee-picker-selected"
      >Đã chọn {{ selected.hoTen || selected.maNhanVien }}</span>
      <AppButton
        label="Hủy"
        severity="secondary"
        outlined
        @click="emit('close')"
      />
      <AppButton
        label="Chọn nhân viên"
        icon="pi pi-check"
        :disabled="!selected || loading"
        @click="confirm"
      />
    </template>
  </Dialog>
</template>

<style scoped>
.employee-picker-search {
  display: grid;
  gap: 6px;
  margin-bottom: 16px;
}
.employee-picker-search > div {
  display: flex;
  gap: 8px;
}
.employee-picker-search .p-inputtext {
  flex: 1;
  min-width: 0;
  min-height: 36px;
}
.employee-picker-search .p-button {
  min-height: 36px;
}
.employee-picker-table {
  overflow: auto;
  max-height: 420px;
  border: 1px solid #dce5ec;
  border-radius: 8px;
}
.employee-picker-table table {
  width: 100%;
  min-width: 620px;
  border-collapse: collapse;
  text-align: left;
}
.employee-picker-table thead {
  position: sticky;
  top: 0;
  background: #f3f7fb;
}
.employee-picker-table th,
.employee-picker-table td {
  padding: 10px;
  border-bottom: 1px solid #e7edf2;
}
.employee-picker-table tr.selected {
  background: #eaf4ff;
}
.employee-picker-pages {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
}
.employee-picker-pages > span:first-child,
.employee-picker-selected {
  margin-right: auto;
  color: #526575;
}
</style>
