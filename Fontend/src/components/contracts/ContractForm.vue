<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue';
import Select from 'primevue/select';
import { recruitmentService } from '@/services/modules/recruitment.service';
import { contractService } from '@/services/modules/contract.service';
import InputText from 'primevue/inputtext';
import InputNumber from 'primevue/inputnumber';
import Textarea from 'primevue/textarea';
import AppButton from '@/components/common/AppButton.vue';
import ContractAllowanceTable from './ContractAllowanceTable.vue';
import ContractEmployeeInfo from './ContractEmployeeInfo.vue';
import { useContractEmployeeProfile } from '@/composables/useContractEmployeeProfile';
import type { EmployeeDto } from '@/types/employee.type';
import ContractEmployeePickerDialog from './ContractEmployeePickerDialog.vue';
import { emptyContractForm, validateContractForm } from '@/utils/contract-api';
import { contractCompensation, contractEndDate } from '@/utils/contract-calculations';
import { employeeService } from '@/services/modules/employee.service';
import type { ContractOption } from '@/types/contract';
import type { AllowanceCatalogItem, CreateContractInput } from '@/types/contract-api';
const props = defineProps<{
  initial?: CreateContractInput;
  initialEmployee?: EmployeeDto;
  initialDepartment?: string;
  initialDepartmentLabel?: string;
  initialPositionLabel?: string;
  probation?: boolean;
  lockEmployee?: boolean;
  saving?: boolean;
}>();
const emit = defineEmits<{ submit: [CreateContractInput]; dirty: [boolean]; cancel: [] }>();
const form = reactive(emptyContractForm());
const errors = ref<Record<string, string>>({});
const {
  employee: employeeProfile,
  loading: loadingEmployeeProfile,
  error: employeeProfileError,
  load: loadEmployeeProfile,
} = useContractEmployeeProfile(
  () => form.maNhanVien,
  () => props.initialEmployee,
);

// Department is form-only until CreateHopDongInput exposes maBoPhan.
const department = ref('');
const allowances = ref<AllowanceCatalogItem[]>([]);
const catalogs = ref<Awaited<ReturnType<typeof contractService.getCatalogs>>>({
  types: [],
  departments: [],
  positions: [],
});
// Preserve saved selections even when a catalog no longer includes them.
const departmentOptions = computed(() => {
  const code = props.initialDepartment;
  return code &&
    department.value === code &&
    !catalogs.value.departments.some((item) => item.value === code)
    ? [{ value: code, label: props.initialDepartmentLabel || code }, ...catalogs.value.departments]
    : catalogs.value.departments;
});
const positionOptions = computed(() => {
  const code = props.initial?.maChucVu;
  return code &&
    form.maChucVu === code &&
    !catalogs.value.positions.some((item) => item.value === code)
    ? [{ value: code, label: props.initialPositionLabel || code }, ...catalogs.value.positions]
    : catalogs.value.positions;
});
const loadingCatalogs = ref(false);
const catalogError = ref('');
const loadingPositions = ref(false);
const positionError = ref('');
const employeePickerVisible = ref(false);
const employeeOptions = ref<ContractOption[]>([]);
const loadingEmployees = ref(false);
const employeeError = ref('');
const loadingDepartmentAllowances = ref(false);
const departmentAllowanceError = ref('');
let positionSequence = 0;
async function loadPositions() {
  const current = ++positionSequence;
  catalogs.value.positions = [];
  positionError.value = '';
  loadingPositions.value = true;
  try {
    const positions = await recruitmentService.getPositions(department.value || null);
    if (current === positionSequence) catalogs.value.positions = positions;
  } catch {
    if (current === positionSequence) positionError.value = 'Không thể tải danh mục chức vụ.';
  } finally {
    if (current === positionSequence) loadingPositions.value = false;
  }
}
watch(
  department,
  () => {
    if (loadingCatalogs.value) return;
    form.maChucVu = '';
    void loadPositions();
  },
  { flush: 'sync' },
);
let catalogSequence = 0;
async function loadCatalogs() {
  const current = ++catalogSequence;
  loadingCatalogs.value = true;
  catalogError.value = '';
  ++positionSequence;
  positionError.value = '';
  loadingPositions.value = false;
  try {
    const [result, allowanceCatalog] = await Promise.all([
      contractService.getCatalogs(department.value || null),
      contractService.getAllowanceCatalog(),
    ]);
    if (current === catalogSequence) {
      catalogs.value = result;
      allowances.value = allowanceCatalog;
    }
  } catch {
    if (current === catalogSequence)
      catalogError.value = 'Không thể tải danh mục hợp đồng, bộ phận, chức vụ và phụ cấp.';
  } finally {
    if (current === catalogSequence) loadingCatalogs.value = false;
  }
}
onBeforeUnmount(() => {
  ++catalogSequence;
  ++positionSequence;
});

function recalculate() {
  const calculated = contractCompensation(form.phuCaps || [], allowances.value, form.luongCoBan);
  if (JSON.stringify(form.phuCaps) !== JSON.stringify(calculated.phuCaps))
    form.phuCaps = calculated.phuCaps;
  form.mucDongBHXH = calculated.mucDongBHXH;
  form.luongPhuCap = calculated.luongPhuCap;
  form.tongThuNhap = props.probation ? (props.initial?.tongThuNhap ?? 0) : calculated.tongThuNhap;
  const type = catalogs.value.types.find((item) => item.value === form.maLoaiHopDong);
  if (form.maLoaiHopDong !== '07004')
    form.ngayKetThuc = contractEndDate(form.ngayBatDau, form.maLoaiHopDong, type?.label || '');
}
let baseline = '';
watch(
  () => [props.initial, props.initialDepartment] as const,
  ([value]) => {
    Object.assign(form, emptyContractForm(), value ? JSON.parse(JSON.stringify(value)) : {});
    // Initial data must retain its position while the department options load.
    loadingCatalogs.value = true;
    department.value = props.initialDepartment || '';
    if (props.probation) form.maLoaiHopDong = '07001';
    recalculate();
    baseline = JSON.stringify(form);
    errors.value = {};
    void loadCatalogs();
  },
  { immediate: true },
);
watch(
  () => [
    form.phuCaps,
    form.luongCoBan,
    form.ngayBatDau,
    form.maLoaiHopDong,
    allowances.value,
    catalogs.value.types,
  ],
  recalculate,
  { deep: true },
);
watch(form, () => emit('dirty', JSON.stringify(form) !== baseline), { deep: true });
async function openEmployeePicker() {
  if (props.saving || props.lockEmployee) return;
  employeePickerVisible.value = true;
  if (employeeOptions.value.length) return;
  loadingEmployees.value = true;
  employeeError.value = '';
  try {
    const employees = await employeeService.list('');
    const withContracts = await Promise.all(
      employees.map(async (employee) => {
        try {
          const history = await contractService.getEmployeeHistory(employee.maNhanVien);
          const expired = history.find((contract) => {
            const status = String(contract.trangThaiHopDong || '')
              .trim()
              .toUpperCase();
            const end = contract.ngayKetThuc?.slice(0, 10);
            const terminal = ['EXP', 'UNACTIVE', '5', '6', '7'].includes(status);
            return terminal || (end ? end < new Date().toISOString().slice(0, 10) : false);
          });
          return {
            value: employee.maNhanVien,
            label: `${employee.maNhanVien} - ${employee.hoTen || 'Không rõ tên'}`,
            expiredContract: !!expired,
            contractEndDate: expired?.ngayKetThuc || undefined,
            departmentCode: employee.maBoPhan?.toString() || '',
            departmentName: employee.tenBoPhan?.toString() || '',
            positionCode: employee.maChucVu?.toString() || '',
            positionName: employee.tenChucVu?.toString() || '',
          } satisfies ContractOption;
        } catch {
          return {
            value: employee.maNhanVien,
            label: `${employee.maNhanVien} - ${employee.hoTen || 'Không rõ tên'}`,
            departmentCode: employee.maBoPhan?.toString() || '',
            departmentName: employee.tenBoPhan?.toString() || '',
            positionCode: employee.maChucVu?.toString() || '',
            positionName: employee.tenChucVu?.toString() || '',
          } satisfies ContractOption;
        }
      }),
    );
    employeeOptions.value = withContracts;
  } catch {
    employeeError.value = 'Không thể tải danh sách nhân viên.';
  } finally {
    loadingEmployees.value = false;
  }
}

async function selectEmployee(option: ContractOption) {
  if (props.saving) return;
  form.maNhanVien = option.value;
  department.value = option.departmentCode || '';
  form.maChucVu = option.positionCode || '';
  try {
    const [detail, history] = await Promise.all([
      loadEmployeeProfile(),
      contractService.getEmployeeHistory(option.value).catch(() => []),
    ]);
    if (form.maNhanVien !== option.value) return;
    department.value = String(detail?.maBoPhan || option.departmentCode || '').trim();
    form.maChucVu = String(detail?.maChucVu || option.positionCode || '').trim();
    const latest =
      history
        .filter((contract) => contract.ngayKetThuc || contract.ngayBatDau)
        .sort((a, b) =>
          String(b.ngayBatDau || b.ngayKyHopDong || '').localeCompare(
            String(a.ngayBatDau || a.ngayKyHopDong || ''),
          ),
        )[0] || history[0];
    if (latest) {
      form.maLoaiHopDong = latest.maLoaiHopDong || form.maLoaiHopDong;
      form.maChucVu = latest.maChucVu || form.maChucVu;
      form.ngayKyHopDong = latest.ngayKyHopDong?.slice(0, 10) || form.ngayKyHopDong;
      form.ngayBatDau = latest.ngayBatDau?.slice(0, 10) || form.ngayBatDau;
      form.ngayKetThuc = latest.ngayKetThuc?.slice(0, 10) || '';
      form.luongCoBan = latest.luongCoBan ?? form.luongCoBan;
      form.tongThuNhap = latest.tongThuNhap ?? form.tongThuNhap;
      form.luongThuViec = latest.luongThuViec ?? form.luongThuViec;
      form.mucDongBHXH = latest.mucDongBHXH ?? form.mucDongBHXH;
      form.ghiChu = latest.ghiChu || '';
      form.phuCaps = (latest.phuCaps || []).map((row) => ({
        maPhuCap: row.maPhuCap,
        tenPhuCap: row.tenPhuCap,
        soTien: row.soTien ?? 0,
        tyLe: row.tyLe,
        mucTinh: row.mucTinh,
        ghiChu: row.ghiChu,
      }));
    }
  } catch {
    // Employee remains selected; contract history is optional enhancement.
  }
  recalculate();
}

async function loadDepartmentAllowances() {
  if (loadingDepartmentAllowances.value || props.saving) return;
  loadingDepartmentAllowances.value = true;
  departmentAllowanceError.value = '';
  try {
    const rows = await contractService.getDepartmentAllowances(department.value || null);
    const mappedCatalog: AllowanceCatalogItem[] = rows.map((row) => ({
      maPhuCap: row.maPhuCap,
      tenPhuCap: row.tenPhuCap || row.maPhuCap,
      loaiTinh: Number(row.loaiApDung) === 2 ? 2 : 1,
      donViThoiGian: 1,
    }));
    allowances.value = [...allowances.value];
    for (const item of mappedCatalog)
      if (!allowances.value.some((catalog) => catalog.maPhuCap === item.maPhuCap))
        allowances.value.push(item);

    const existing = new Map((form.phuCaps || []).map((row) => [row.maPhuCap, row]));
    for (const row of rows) {
      const current = existing.get(row.maPhuCap);
      existing.set(row.maPhuCap, {
        maPhuCap: row.maPhuCap,
        tenPhuCap: row.tenPhuCap || current?.tenPhuCap,
        soTien: row.soTien ?? current?.soTien ?? 0,
        tyLe: row.tyLe ?? current?.tyLe,
        mucTinh: row.mucTinh ?? current?.mucTinh,
        ghiChu: row.ghiChu ?? current?.ghiChu,
      });
    }
    form.phuCaps = [...existing.values()];
    recalculate();
  } catch (error) {
    departmentAllowanceError.value =
      error instanceof Error ? error.message : 'Không thể tải phụ cấp theo bộ phận.';
  } finally {
    loadingDepartmentAllowances.value = false;
  }
}
const textFields = [
  { key: 'maNhanVien', label: 'Mã nhân viên' },
  { key: 'soHopDongLaoDong', label: 'Số hợp đồng' },
] as const;
const dates = [
  { key: 'ngayKyHopDong', label: 'Ngày ký' },
  { key: 'ngayBatDau', label: 'Ngày bắt đầu' },
  { key: 'ngayKetThuc', label: 'Ngày kết thúc' },
] as const;
const money = [
  { key: 'luongCoBan', label: 'Lương cơ bản' },
  { key: 'luongThuViec', label: 'Lương thử việc' },
  { key: 'mucDongBHXH', label: 'Mức đóng BHXH' },
  { key: 'luongPhuCap', label: 'Tổng phụ cấp' },
  { key: 'tongThuNhap', label: 'Tổng thu nhập dự kiến' },
] as const;
function submit() {
  if (
    props.saving ||
    loadingCatalogs.value ||
    loadingPositions.value ||
    positionError.value ||
    catalogError.value
  )
    return;
  recalculate();
  errors.value = validateContractForm(form, props.probation);
  if (Object.keys(errors.value).length) return;
  emit('submit', JSON.parse(JSON.stringify(form)));
}
</script>
<template>
  <form novalidate class="contract-form" @submit.prevent="submit">
    <section class="profile-panel">
      <h2><i class="pi pi-file-edit" aria-hidden="true" /> Thông tin hợp đồng</h2>
      <p v-if="catalogError || positionError" role="alert" class="field-error">
        {{ catalogError || positionError }}
        <AppButton
          type="button"
          label="Tải lại danh mục"
          text
          :disabled="saving || loadingCatalogs"
          @click="loadCatalogs"
        />
      </p>
      <div class="contract-fields">
        <template v-for="field in textFields" :key="field.key">
          <div class="field wide-field">
            <label :for="'contract-' + field.key">{{ field.label }} *</label>
            <div v-if="field.key === 'maNhanVien'" class="employee-control">
              <InputText
                :id="'contract-' + field.key"
                v-model="form[field.key]"
                placeholder="Chọn nhân viên"
                :disabled="saving || lockEmployee"
                :invalid="!!errors[field.key]"
              />
              <AppButton
                v-if="!lockEmployee"
                type="button"
                label="Chọn nhân viên"
                icon="pi pi-users"
                severity="secondary"
                outlined
                :loading="loadingEmployees"
                :disabled="saving || probation"
                @click="openEmployeePicker"
              />
            </div>
            <InputText
              v-else
              :id="'contract-' + field.key"
              v-model="form[field.key]"
              placeholder="Nhập số hợp đồng"
              :disabled="saving"
              :invalid="!!errors[field.key]"
            />
            <small class="field-error">{{ errors[field.key] }}</small>
          </div>
        </template>

        <ContractEmployeeInfo
          class="full"
          :employee="employeeProfile"
          :loading="loadingEmployeeProfile"
          :error="employeeProfileError"
          @retry="loadEmployeeProfile(true)"
        />
        <div class="field">
          <label for="contract-type">Loại hợp đồng *</label>
          <Select
            v-model="form.maLoaiHopDong"
            input-id="contract-type"
            :options="catalogs.types"
            option-label="label"
            option-value="value"
            filter
            filter-by="label,value"
            show-clear
            placeholder="Chọn loại hợp đồng"
            empty-message="Chưa có loại hợp đồng"
            empty-filter-message="Không tìm thấy loại hợp đồng"
            :loading="loadingCatalogs"
            :disabled="probation || saving || loadingCatalogs || !!catalogError"
            :invalid="!!errors.maLoaiHopDong"
            @update:model-value="form.maLoaiHopDong = $event || ''"
          />
          <small class="field-error">{{ errors.maLoaiHopDong }}</small>
        </div>
        <div class="field">
          <label for="contract-department">Bộ phận</label>
          <Select
            v-model="department"
            input-id="contract-department"
            :options="departmentOptions"
            option-label="label"
            option-value="value"
            filter
            filter-by="label,value"
            show-clear
            placeholder="Chọn bộ phận"
            empty-message="Chưa có bộ phận"
            empty-filter-message="Không tìm thấy bộ phận"
            :loading="loadingCatalogs"
            :disabled="probation || saving || loadingCatalogs || !!catalogError"
          />
          <small v-if="!probation">Bộ phận chưa được lưu cùng hợp đồng.</small>
        </div>
        <div class="field">
          <label for="contract-position">Chức vụ{{ probation ? ' *' : '' }}</label>
          <Select
            v-model="form.maChucVu"
            input-id="contract-position"
            :options="positionOptions"
            option-label="label"
            option-value="value"
            filter
            filter-by="label,value"
            show-clear
            placeholder="Chọn chức vụ"
            empty-message="Chưa có chức vụ"
            empty-filter-message="Không tìm thấy chức vụ"
            :loading="loadingCatalogs || loadingPositions"
            :disabled="
              probation ||
              saving ||
              loadingCatalogs ||
              loadingPositions ||
              !!catalogError ||
              !!positionError
            "
            :invalid="!!errors.maChucVu"
            @update:model-value="form.maChucVu = $event || ''"
          />
          <small class="field-error">{{ positionError || errors.maChucVu }}</small>
        </div>
      </div>
      <div class="date-section">
        <h3><i class="pi pi-calendar" aria-hidden="true" /> Thời hạn hợp đồng</h3>
        <div class="contract-fields date-fields">
          <div v-for="field in dates" :key="field.key" class="field">
            <label :for="'contract-' + field.key"
              >{{ field.label }}{{ field.key !== 'ngayKetThuc' || probation ? ' *' : '' }}</label
            >
            <InputText
              :id="'contract-' + field.key"
              v-model="form[field.key]"
              type="date"
              :disabled="
                saving ||
                (field.key === 'ngayKetThuc' && form.maLoaiHopDong !== '07004') ||
                (probation && field.key === 'ngayBatDau')
              "
              :invalid="!!errors[field.key]"
            />
            <small class="field-error">{{ errors[field.key] }}</small>
          </div>
        </div>
      </div>
    </section>
    <section class="profile-panel">
      <h2><i class="pi pi-wallet" aria-hidden="true" /> Lương và thu nhập</h2>
      <div class="contract-fields">
        <div
          v-for="(field, index) in money"
          :key="field.key"
          class="field"
          :class="{
            'wide-field': index < 2,
            'calculated-field': index >= 2,
            'total-field': field.key === 'tongThuNhap',
          }"
        >
          <label :for="'contract-' + field.key">{{ field.label }} (VND)</label>
          <InputNumber
            v-model="form[field.key]"
            :input-id="'contract-' + field.key"
            :min="0"
            :max-fraction-digits="2"
            locale="vi-VN"
            :disabled="
              saving ||
              probation ||
              ['mucDongBHXH', 'luongPhuCap', 'tongThuNhap'].includes(field.key)
            "
            :invalid="!!errors[field.key]"
          />
          <small class="field-error">{{ errors[field.key] }}</small>
        </div>
      </div>
    </section>
    <ContractAllowanceTable
      :catalog="allowances"
      :model-value="form.phuCaps || []"
      :busy="saving || loadingCatalogs || !!catalogError"
      :errors="errors"
      :loading-department-allowances="loadingDepartmentAllowances"
      @update:model-value="form.phuCaps = $event"
      @load="loadDepartmentAllowances"
    />
    <section class="profile-panel note-panel">
      <div class="field full">
        <label for="contract-note">Ghi chú</label>
        <Textarea
          id="contract-note"
          v-model="form.ghiChu"
          :rows="3"
          :disabled="saving || probation"
        />
      </div>
    </section>
    <p v-if="Object.keys(errors).length" role="alert" class="field-error">
      Vui lòng kiểm tra các trường chưa hợp lệ.
    </p>
    <footer class="dialog-footer">
      <small class="required-hint">Các trường có dấu * là bắt buộc.</small>
      <div class="footer-actions">
        <AppButton
          v-if="!probation"
          type="button"
          label="Hủy"
          severity="secondary"
          outlined
          :disabled="saving"
          @click="emit('cancel')"
        />
        <AppButton
          type="submit"
          :label="probation ? 'Tạo hợp đồng thử việc' : 'Lưu hợp đồng'"
          icon="pi pi-save"
          :loading="saving"
          :disabled="saving || loadingCatalogs || !!catalogError"
        />
      </div>
    </footer>
    <ContractEmployeePickerDialog
      :visible="employeePickerVisible"
      :options="employeeOptions"
      :selected-value="form.maNhanVien"
      :disabled="saving"
      @update:visible="employeePickerVisible = $event"
      @select="selectEmployee"
    />
    <p v-if="employeeError || departmentAllowanceError" role="alert" class="field-error">
      {{ employeeError || departmentAllowanceError }}
    </p>
  </form>
</template>
<style scoped>
.contract-form {
  display: grid;
  gap: 18px;
  min-width: 0;
  container-type: inline-size;
}
.contract-form > .profile-panel {
  margin: 0;
  padding: 22px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 2px 6px rgb(15 23 42 / 3%);
}
.profile-panel h2 {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 22px;
  padding: 0;
  border: 0;
  color: #1e293b;
  font-size: 15px;
  font-weight: 650;
  line-height: 1.5;
}
.profile-panel h2 i {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: #eff6ff;
  color: #0067c0;
  font-size: 15px;
}
.contract-fields {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 18px 16px;
  align-items: start;
}
.field {
  display: flex;
  flex-direction: column;
  grid-column: span 2;
  min-width: 0;
  gap: 7px;
  color: #334155;
  font-size: 14px;
}
.field > label {
  line-height: 20px;
  color: #475569;
  font-size: 13px;
  font-weight: 550;
}
.wide-field {
  grid-column: span 3;
}
.full {
  grid-column: 1 / -1;
}
.field :deep(.p-inputtext),
.field :deep(.p-select),
.field :deep(.p-inputnumber),
.field :deep(.p-textarea) {
  width: 100%;
  min-width: 0;
  font-size: 14px;
  border-radius: 8px;
}
.field :deep(.p-inputtext),
.field :deep(.p-select) {
  height: 42px;
}
.field :deep(.p-inputtext:enabled:hover),
.field :deep(.p-select:not(.p-disabled):hover) {
  border-color: #93b4dc;
}
.field :deep(.p-inputtext:enabled:focus),
.field :deep(.p-select.p-focus),
.field :deep(.p-textarea:enabled:focus) {
  border-color: #1683df;
  box-shadow: 0 0 0 3px rgb(22 131 223 / 10%);
}
.field :deep(.p-inputtext:disabled),
.field :deep(.p-disabled) {
  opacity: 1;
  background: #f8fafc;
  color: #64748b;
}
.employee-control {
  display: flex;
  align-items: stretch;
  gap: 8px;
  min-width: 0;
}
.employee-control > :deep(.p-inputtext) {
  flex: 1;
  width: 0;
}
.employee-control :deep(.p-button) {
  flex-shrink: 0;
  height: 42px;
  font-size: 13px;
  white-space: nowrap;
}
.field :deep(.p-inputnumber-input) {
  width: 100%;
  text-align: right;
  font-variant-numeric: tabular-nums;
}
.field :deep(.p-select-label) {
  padding-block: 10px;
}
.field :deep(.p-textarea) {
  min-height: 86px;
  resize: vertical;
}
.field small {
  font-size: 12px;
  line-height: 1.5;
  font-weight: 400;
}
.field small:empty {
  display: none;
}
.date-section {
  margin-top: 22px;
  padding-top: 18px;
  border-top: 1px solid #edf0f4;
}
.date-section h3 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 16px;
  color: #475569;
  font-size: 13px;
  font-weight: 600;
}
.date-section h3 i {
  color: #94a3b8;
  font-size: 14px;
}
.calculated-field {
  padding: 14px;
  border: 1px solid #e8edf3;
  border-radius: 10px;
  background: #f8fafc;
}
.calculated-field :deep(.p-inputtext:disabled) {
  border-color: transparent;
  padding-inline: 0;
  background: transparent;
  color: #334155;
  font-weight: 600;
  font-size: 16px;
}
.total-field {
  border-color: #d4e7fc;
  background: #eff6ff;
}
.total-field > label,
.total-field :deep(.p-inputtext:disabled) {
  color: #005aab;
}
.note-panel .field {
  gap: 10px;
}
.field-error {
  color: #b42318;
}
p.field-error {
  margin: 0;
  font-size: 13px;
}
.dialog-footer {
  position: sticky;
  bottom: 0;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin: 0;
  padding: 14px 20px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  background: rgb(255 255 255 / 97%);
  box-shadow: 0 -4px 16px rgb(15 23 42 / 4%);
}
.required-hint {
  color: #64748b;
  font-size: 12px;
}
.footer-actions {
  display: flex;
  gap: 10px;
}
.dialog-footer :deep(.p-button) {
  min-height: 40px;
  border-radius: 8px;
  font-size: 14px;
  white-space: nowrap;
}
.dialog-footer :deep(.p-button[type='submit']) {
  min-width: 154px;
}
@container (max-width: 640px) {
  .contract-fields {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .field,
  .wide-field {
    grid-column: span 1;
  }
  .full,
  .total-field {
    grid-column: 1 / -1;
  }
  .date-fields {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .employee-control {
    flex-wrap: wrap;
  }
  .employee-control > :deep(.p-inputtext) {
    width: 100%;
    flex-basis: 100%;
  }
  .employee-control :deep(.p-button) {
    width: 100%;
  }
}
@container (max-width: 460px) {
  .contract-form > .profile-panel {
    padding: 16px;
  }
  .contract-fields,
  .date-fields {
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
  }
  .field,
  .wide-field {
    grid-column: 1 / -1;
  }
  .dialog-footer {
    flex-wrap: wrap;
    padding: 12px;
  }
  .footer-actions {
    width: 100%;
  }
  .footer-actions :deep(.p-button) {
    flex: 1;
  }
}
</style>
