<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import AppButton from '@/components/common/AppButton.vue';
import AppInput from '@/components/common/AppInput.vue';
import AppSelect from '@/components/common/AppSelect.vue';
import EmployeePickerDialog from '@/components/common/EmployeePickerDialog.vue';
import { employeeService } from '@/services/modules/employee.service';
import type { EmployeeDto } from '@/types/employee.type';
import InsuranceMovementUnitPicker from './InsuranceMovementUnitPicker.vue';
import { dateLabel, employeeFields, type InsuranceEmployee } from './insurance-records';
import {
  movementAmounts,
  movementDates,
  movementTextFields,
  type Movement,
  type MovementInput,
  type MovementType,
} from './insurance-movements';
import {
  getMovement,
  listMovementTypes,
  movementError,
  saveMovement,
} from './insurance-movements.service';
import { listInsuranceUnits, unitError } from './insurance-units.service';
import type { InsuranceUnit } from './insurance-units';
import './insurance-records.css';
import './insurance-movements.css';

const route = useRoute();
const router = useRouter();
const edit = computed(() => route.name === 'insurance-movement-edit');
const id = computed(() => Number(route.params.id));
const title = computed(() => (edit.value ? 'Chỉnh sửa biến động BHXH' : 'Thêm biến động BHXH'));
const back = computed(() => ({
  name: 'insurance-movements',
  query: { type: route.query.type, department: route.query.department, month: route.query.month },
}));
const original = ref<Movement>();
const employee = ref<EmployeeDto>();
const form = ref(makeForm());
const types = ref<MovementType[]>([]);
const typesLoading = ref(false);
const typesError = ref('');
const units = ref<InsuranceUnit[]>([]);
const unitsLoaded = ref(false);
const unitsLoading = ref(false);
const unitsError = ref('');
const employeePicker = ref(false);
const unitPicker = ref(false);
const loadError = ref('');
const error = ref('');
const loading = ref(false);
const saving = ref(false);
const reload = ref(0);
let unitRequest: AbortController | undefined;
let typeRequest: AbortController | undefined;

const unitName = computed(() => {
  const key = form.value.maDonViBHXH;
  return key === null ? '' : (units.value.find((unit) => unit.id === key)?.tenDonVi ?? '#' + key);
});
const availableTypes = computed(() =>
  types.value.filter(
    (item) => item.trangThai || item.maLoaiBienDong === original.value?.maLoaiBienDong,
  ),
);
const typeOptions = computed(() => {
  const code = form.value.maLoaiBienDong;
  const options = availableTypes.value.map((item) => ({
    value: item.maLoaiBienDong,
    label: item.tenLoaiBienDong,
  }));
  return code && !options.some((option) => option.value === code)
    ? [{ value: code, label: code }, ...options]
    : options;
});
const selectedType = computed(() =>
  types.value.find((item) => item.maLoaiBienDong === form.value.maLoaiBienDong),
);

function makeForm(row?: Movement) {
  return {
    maNV: row?.maNV ?? '',
    thangNam: row?.thangNam ?? '',
    maDonViBHXH: row?.maDonViBHXH ?? null,
    maLoaiBienDong: row?.maLoaiBienDong ?? '',
    trangThai: row?.trangThai ?? 'DRAFT',
    maSoBHXH: row?.maSoBHXH ?? '',
    ngayApDung: row?.ngayApDung ?? '',
    tuThang: row?.tuThang ?? '',
    denThang: row?.denThang ?? '',
    ngayPhatSinh: row?.ngayPhatSinh ?? '',
    ngayKeKhai: row?.ngayKeKhai ?? '',
    ghiChu: row?.ghiChu ?? '',
    lyDoBienDong: row?.lyDoBienDong ?? '',
    maQuyetDinh: row?.maQuyetDinh ?? '',
    nguonPhatSinh: row?.nguonPhatSinh ?? '',
    maThamChieuNguon: row?.maThamChieuNguon ?? '',
    mucLuongDongCu: row?.mucLuongDongCu ?? '',
    mucLuongDongMoi: row?.mucLuongDongMoi ?? '',
    luongChucDanh: row?.luongChucDanh ?? '',
    phuCapTinhDong: row?.phuCapTinhDong ?? '',
    khoanBoSungTinhDong: row?.khoanBoSungTinhDong ?? '',
  };
}

function employeeValue(key: string, fallback?: string | null) {
  return employee.value?.[key] == null ? (fallback ?? null) : String(employee.value[key]);
}

const identity = computed(() => {
  const stored = original.value?.maNV === form.value.maNV ? original.value : undefined;
  const person: InsuranceEmployee = {
    maNV: form.value.maNV,
    hoTen: employeeValue('hoTen', stored?.hoTen),
    ngaySinh: employeeValue('ngaySinh', stored?.ngaySinh),
    gioiTinh: employeeValue('gioiTinh'),
    maBoPhan: employeeValue('maBoPhan', stored?.maBoPhan),
    tenBoPhan: employeeValue('tenBoPhan', stored?.tenBoPhan),
    maChucVu: employeeValue('maChucVu', stored?.maChucVu),
    tenChucVu: employeeValue('tenChucVu', stored?.tenChucVu),
    soDienThoai: employeeValue('soDienThoai', stored?.soDienThoai),
    diaChiThuongTru: employeeValue('diaChiThuongTru'),
    diaChiLienHe: employeeValue('diaChiLienHe'),
  };
  return [
    ...employeeFields(person).slice(1),
    { label: 'Email', value: employeeValue('email', stored?.email) },
    {
      label: 'Ngày tuyển dụng',
      value: dateLabel(employeeValue('ngayTuyenDung', stored?.ngayTuyenDung)),
    },
  ];
});

async function loadUnits() {
  unitRequest?.abort();
  const request = new AbortController();
  unitRequest = request;
  unitsLoading.value = true;
  unitsError.value = '';
  try {
    const items = await listInsuranceUnits(request.signal);
    if (request.signal.aborted) return;
    units.value = items;
    unitsLoaded.value = true;
  } catch (cause) {
    if (!request.signal.aborted)
      unitsError.value = unitError(cause, 'Không thể tải danh sách đơn vị BHXH.');
  } finally {
    if (!request.signal.aborted) unitsLoading.value = false;
  }
}

async function loadTypes() {
  typeRequest?.abort();
  const request = new AbortController();
  typeRequest = request;
  typesLoading.value = true;
  typesError.value = '';
  try {
    const items = await listMovementTypes(request.signal);
    if (!request.signal.aborted) types.value = items;
  } catch (cause) {
    if (!request.signal.aborted)
      typesError.value = movementError(cause, 'Không thể tải danh mục loại biến động.');
  } finally {
    if (!request.signal.aborted) typesLoading.value = false;
  }
}
void loadTypes();
onBeforeUnmount(() => {
  unitRequest?.abort();
  typeRequest?.abort();
});

watch(
  [edit, id, reload],
  async ([editing, movementId], _, onCleanup) => {
    const request = new AbortController();
    onCleanup(() => request.abort());
    original.value = undefined;
    employee.value = undefined;
    form.value = makeForm();
    employeePicker.value = false;
    unitPicker.value = false;
    loadError.value = '';
    error.value = '';
    loading.value = editing;
    if (!editing) return;
    try {
      if (!Number.isSafeInteger(movementId) || movementId <= 0) {
        loadError.value = 'Mã biến động không hợp lệ.';
        return;
      }
      const row = await getMovement(movementId, request.signal);
      if (request.signal.aborted) return;
      original.value = row;
      form.value = makeForm(row);
      if (row.maDonViBHXH !== null && !unitsLoaded.value) void loadUnits();
      // The detail query returns the movement itself, so resolve the current employee separately.
      void employeeService
        .list(row.maNV)
        .then((matches) => {
          if (!request.signal.aborted && form.value.maNV === row.maNV && !employee.value)
            employee.value = matches.find((person) => person.maNhanVien.trim() === row.maNV);
        })
        .catch(() => {
          // A legacy movement may refer to an employee unavailable in the picker.
        });
    } catch (cause) {
      if (!request.signal.aborted)
        loadError.value = movementError(cause, 'Không thể tải chi tiết biến động.');
    } finally {
      if (!request.signal.aborted) loading.value = false;
    }
  },
  { immediate: true },
);

function chooseEmployee(person: EmployeeDto) {
  const code = person.maNhanVien.trim();
  if (form.value.maNV !== code) form.value.maSoBHXH = '';
  employee.value = person;
  form.value.maNV = code;
  employeePicker.value = false;
}

function openUnits() {
  unitPicker.value = true;
  if (!unitsLoaded.value && !unitsLoading.value) void loadUnits();
}

function chooseUnit(unit: InsuranceUnit) {
  form.value.maDonViBHXH = unit.id;
  unitPicker.value = false;
}

const optional = (value: string) => value.trim() || null;
const amount = (value: number | string) => (value === '' ? null : Number(value));
function updatePeriod() {
  if (!form.value.thangNam) form.value.thangNam = form.value.tuThang.slice(0, 7);
}

async function submit() {
  if (saving.value || loading.value) return;
  const values = form.value;
  error.value = '';
  if (!values.maNV) {
    error.value = 'Chọn nhân viên.';
    return;
  }
  if (!values.maLoaiBienDong && (!original.value || original.value.maLoaiBienDong)) {
    error.value = 'Chọn loại biến động.';
    return;
  }
  if (values.denThang && values.denThang < values.tuThang) {
    error.value = 'Đến tháng phải từ thời điểm bắt đầu trở đi.';
    return;
  }
  if (
    movementAmounts.some(
      ({ key }) => values[key] !== '' && !Number.isSafeInteger(Number(values[key])),
    )
  ) {
    error.value = 'Các khoản tiền phải là số nguyên hợp lệ.';
    return;
  }
  const oldSalary = amount(values.mucLuongDongCu);
  const newSalary = amount(values.mucLuongDongMoi);
  if (
    (selectedType.value?.yeuCauMucLuongCu && oldSalary === null) ||
    (selectedType.value?.yeuCauMucLuongMoi && newSalary === null)
  ) {
    error.value = 'Nhập mức lương đóng theo yêu cầu của loại biến động.';
    return;
  }
  const sameType =
    !!original.value && (original.value.maLoaiBienDong ?? '') === values.maLoaiBienDong;
  const typeName = selectedType.value?.tenLoaiBienDong;
  const input: MovementInput = {
    maNV: values.maNV,
    thangNam: values.thangNam,
    loaiBienDong:
      sameType && original.value
        ? original.value.loaiBienDong
        : typeName && typeName.length <= 50
          ? typeName
          : values.maLoaiBienDong,
    maDonViBHXH: values.maDonViBHXH,
    maLoaiBienDong: values.maLoaiBienDong || null,
    trangThai: values.trangThai,
    ngayApDung: values.ngayApDung,
    tuThang: values.tuThang,
    denThang: values.denThang || null,
    ngayPhatSinh: values.ngayPhatSinh || null,
    ngayKeKhai: values.ngayKeKhai || null,
    maSoBHXH: optional(values.maSoBHXH),
    ghiChu: optional(values.ghiChu),
    lyDoBienDong: optional(values.lyDoBienDong),
    maQuyetDinh: optional(values.maQuyetDinh),
    nguonPhatSinh: optional(values.nguonPhatSinh),
    maThamChieuNguon: optional(values.maThamChieuNguon),
    mucLuongDongCu: oldSalary,
    mucLuongDongMoi: newSalary,
    luongChucDanh: amount(values.luongChucDanh),
    phuCapTinhDong: amount(values.phuCapTinhDong),
    khoanBoSungTinhDong: amount(values.khoanBoSungTinhDong),
  };
  const location = route.fullPath;
  const editing = edit.value;
  saving.value = true;
  try {
    await saveMovement(input, editing ? id.value : undefined);
    if (route.fullPath === location)
      await router.push({
        ...back.value,
        query: { ...back.value.query, saved: editing ? 'updated' : 'created' },
      });
  } catch (cause) {
    if (route.fullPath === location)
      error.value = movementError(cause, 'Không thể lưu biến động BHXH. Vui lòng thử lại.');
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <section class="bhxh-workspace bhxh-declaration movement-controls">
    <RouterLink
      :to="back"
      class="bhxh-back"
    >
      <i
        class="pi pi-arrow-left"
        aria-hidden="true"
      /> Biến động BHXH
    </RouterLink>
    <header class="bhxh-heading">
      <div>
        <span class="bhxh-eyebrow">Bảo hiểm xã hội</span>
        <h1>{{ title }}</h1>
        <p>Chọn nhân viên, đơn vị BHXH và nhập thông tin kỳ biến động.</p>
      </div>
    </header>
    <p
      v-if="loading"
      class="bhxh-state"
      role="status"
    >
      Đang tải biến động…
    </p>
    <div
      v-else-if="loadError"
      class="bhxh-state"
    >
      <p
        class="bhxh-error"
        role="alert"
      >
        {{ loadError }}
      </p>
      <AppButton
        label="Thử lại"
        outlined
        @click="reload++"
      />
    </div>
    <form
      v-else
      @submit.prevent="submit"
    >
      <fieldset
        class="bhxh-form-shell"
        :disabled="saving"
      >
        <section class="bhxh-card bhxh-form-card">
          <header class="bhxh-card-heading">
            <h2>Thông tin nhân viên</h2>
          </header>
          <div class="movement-actions">
            <label for="movement-employee">Mã nhân viên *</label>
            <AppInput
              id="movement-employee"
              :model-value="form.maNV"
              readonly
              placeholder="Chọn nhân viên"
            />
            <AppButton
              type="button"
              label="Tìm nhân viên"
              icon="pi pi-search"
              outlined
              @click="employeePicker = true"
            />
          </div>
          <div class="bhxh-form-grid">
            <label
              v-for="field in identity"
              :key="field.label"
            >
              {{ field.label }}
              <AppInput
                :model-value="field.value ?? ''"
                readonly
                placeholder="—"
              />
            </label>
          </div>
        </section>
        <section class="bhxh-card bhxh-form-card">
          <header class="bhxh-card-heading">
            <h2>Thông tin biến động</h2>
          </header>
          <div class="movement-actions">
            <label for="movement-unit">Đơn vị BHXH</label>
            <AppInput
              id="movement-unit"
              :model-value="unitName"
              readonly
              placeholder="Chọn đơn vị BHXH"
            />
            <AppButton
              type="button"
              label="Tra cứu đơn vị"
              icon="pi pi-search"
              outlined
              @click="openUnits"
            />
            <AppButton
              v-if="form.maDonViBHXH !== null"
              type="button"
              label="Bỏ chọn"
              text
              @click="form.maDonViBHXH = null"
            />
          </div>
          <p
            v-if="typesError"
            class="bhxh-error"
            role="alert"
          >
            {{ typesError }} <AppButton
              type="button"
              label="Thử lại"
              text
              @click="loadTypes"
            />
          </p>
          <div class="bhxh-form-grid">
            <div class="movement-field">
              <label
                id="movement-type-label"
                for="movement-type"
              >Loại biến động{{ !original || original.maLoaiBienDong ? ' *' : '' }}</label>
              <AppSelect
                v-model="form.maLoaiBienDong"
                input-id="movement-type"
                aria-labelledby="movement-type-label"
                :options="typeOptions"
                option-label="label"
                option-value="value"
                :placeholder="original?.loaiBienDong || 'Chọn loại biến động'"
                :loading="typesLoading"
                :disabled="saving || typesLoading || !!typesError"
                :pt="{ label: { 'aria-required': !original || !!original.maLoaiBienDong } }"
                filter
              />
            </div>
            <label>Kỳ kê khai *
              <AppInput
                v-model="form.thangNam"
                required
                maxlength="7"
                pattern="[!-~]+"
                placeholder="YYYY-MM"
              /></label>
            <label>Trạng thái *
              <AppInput
                v-model="form.trangThai"
                required
                maxlength="30"
                pattern="[!-~]+"
              /></label>
            <label
              v-for="field in movementDates"
              :key="field.key"
            >
              {{ field.label }}{{ 'required' in field ? ' *' : '' }}
              <AppInput
                v-model="form[field.key]"
                type="date"
                :required="'required' in field"
                :min="field.key === 'denThang' ? form.tuThang || undefined : undefined"
                @change="field.key === 'tuThang' && updatePeriod()"
              />
            </label>
            <label
              v-for="field in movementTextFields"
              :key="field.key"
            >
              {{ field.label }}
              <AppInput
                v-model="form[field.key]"
                :maxlength="field.max"
                :pattern="'code' in field ? '[!-~]+' : undefined"
              />
            </label>
          </div>
        </section>
        <section class="bhxh-card bhxh-form-card">
          <header class="bhxh-card-heading">
            <h2>Mức đóng BHXH</h2>
          </header>
          <div class="bhxh-form-grid">
            <label
              v-for="field in movementAmounts"
              :key="field.key"
            >
              {{ field.label }} (VND)
              <AppInput
                v-model.number="form[field.key]"
                type="number"
                step="1"
                :required="
                  field.key === 'mucLuongDongCu'
                    ? selectedType?.yeuCauMucLuongCu
                    : field.key === 'mucLuongDongMoi' && selectedType?.yeuCauMucLuongMoi
                "
              />
            </label>
          </div>
        </section>
      </fieldset>
      <div class="bhxh-form-footer">
        <p
          v-if="error"
          class="bhxh-error"
          role="alert"
        >
          {{ error }}
        </p>
        <AppButton
          type="button"
          label="Hủy"
          outlined
          :disabled="saving"
          @click="router.push(back)"
        />
        <AppButton
          type="submit"
          label="Lưu biến động"
          icon="pi pi-check"
          :loading="saving"
        />
      </div>
    </form>
    <EmployeePickerDialog
      v-if="employeePicker"
      :selected-code="form.maNV"
      @close="employeePicker = false"
      @select="chooseEmployee"
    />
    <InsuranceMovementUnitPicker
      v-if="unitPicker"
      :selected-id="form.maDonViBHXH"
      :items="units"
      :loading="unitsLoading"
      :error="unitsError"
      @retry="loadUnits"
      @close="unitPicker = false"
      @select="chooseUnit"
    />
  </section>
</template>
