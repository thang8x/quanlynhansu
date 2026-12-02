<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import Select from 'primevue/select';
import AppButton from '@/components/common/AppButton.vue';
import EmployeePickerDialog from '@/components/common/EmployeePickerDialog.vue';
import { employeeService } from '@/services/modules/employee.service';
import type { EmployeeDto, MasterCode } from '@/types/employee.type';
import {
  declarationFields,
  declarationForm,
  declarationPayload,
  employeeFields,
  validateDeclaration,
  type InsuranceEmployee,
  type InsuranceRecord,
} from './insurance-records';
import { findInsuranceRecord, recordError, saveDeclaration } from './insurance-records.service';
import './insurance-records.css';

const route = useRoute();
const router = useRouter();
const code = computed(() => {
  if (typeof route.params.maNV === 'string') return route.params.maNV;
  return typeof route.query.maNV === 'string' ? route.query.maNV : '';
});
const edit = computed(() => typeof route.params.maNV === 'string' && !!route.params.maNV);
const title = computed(() => (edit.value ? 'Cập nhật tờ khai BHXH' : 'Lập tờ khai BHXH'));
const back = { name: 'insurance-submissions' };
const original = ref<InsuranceRecord>();
const employee = ref<InsuranceEmployee>();
const form = ref(declarationForm());
const picker = ref(false);
const saving = ref(false);
const loading = ref(false);
const loadError = ref('');
const error = ref('');
const submitted = ref(false);
const reload = ref(0);
const formElement = ref<HTMLFormElement>();
const errors = computed(() => (submitted.value ? validateDeclaration(form.value) : {}));
const textFields = declarationFields.filter(({ key }) => key !== 'tinhThanhPho');
const provinces = ref<MasterCode[]>([]);
const provincesLoading = ref(false);
const provincesError = ref(false);
const provinceOptions = computed(() => {
  const saved = form.value.tinhThanhPho;
  return saved && !provinces.value.some(({ maKey }) => maKey === saved)
    ? [{ maKey: saved, tenGiaTri: `Mã đã lưu (${saved})` }, ...provinces.value]
    : provinces.value;
});

async function loadProvinces() {
  provincesLoading.value = true;
  provincesError.value = false;
  try {
    provinces.value = await employeeService.masterCodes('01');
  } catch {
    provincesError.value = true;
  } finally {
    provincesLoading.value = false;
  }
}

onMounted(loadProvinces);

watch(
  [code, reload],
  async ([maNV], _, onCleanup) => {
    const controller = new AbortController();
    onCleanup(() => controller.abort());
    original.value = undefined;
    employee.value = undefined;
    form.value = declarationForm();
    error.value = '';
    loadError.value = '';
    submitted.value = false;
    loading.value = !!maNV;
    if (!maNV) return;
    const hint = Number(route.query.page);
    try {
      if (!edit.value) {
        const detail = await employeeService.getEmployeeDetail(maNV);
        employee.value = {
          maNV: detail.maNhanVien.trim(),
          hoTen: detail.hoTen == null ? null : String(detail.hoTen),
          gioiTinh: detail.gioiTinh == null ? null : String(detail.gioiTinh),
          ngaySinh: detail.ngaySinh == null ? null : String(detail.ngaySinh),
          maBoPhan: detail.maBoPhan == null ? null : String(detail.maBoPhan),
          tenBoPhan: detail.tenBoPhan == null ? null : String(detail.tenBoPhan),
          maChucVu: detail.maChucVu == null ? null : String(detail.maChucVu),
          tenChucVu: detail.tenChucVu == null ? null : String(detail.tenChucVu),
          soDienThoai: detail.soDienThoai == null ? null : String(detail.soDienThoai),
          diaChiThuongTru: detail.diaChiThuongTru == null ? null : String(detail.diaChiThuongTru),
          diaChiLienHe: detail.diaChiLienHe == null ? null : String(detail.diaChiLienHe),
        };
        const existingNumber = String(detail.soBaoHiemXaHoi ?? '').trim();
        form.value = {
          ...declarationForm(),
          dangKyLanDau: !existingNumber,
          soSoBHXH: existingNumber,
        };
        return;
      }
      const record = await findInsuranceRecord(
        maNV,
        Number.isSafeInteger(hint) && hint <= 2147483647 ? hint : 0,
        controller.signal,
      );
      if (controller.signal.aborted) return;
      original.value = record;
      employee.value = record;
      form.value = declarationForm(record);
    } catch (cause) {
      if (!controller.signal.aborted)
        loadError.value = recordError(cause, 'Không thể tải tờ khai BHXH.');
    } finally {
      if (!controller.signal.aborted) loading.value = false;
    }
  },
  { immediate: true },
);

function chooseEmployee(row: EmployeeDto) {
  employee.value = {
    maNV: row.maNhanVien.trim(),
    hoTen: row.hoTen == null ? null : String(row.hoTen),
    gioiTinh: row.gioiTinh == null ? null : String(row.gioiTinh),
    ngaySinh: row.ngaySinh == null ? null : String(row.ngaySinh),
    maBoPhan: row.maBoPhan == null ? null : String(row.maBoPhan),
    tenBoPhan: row.tenBoPhan == null ? null : String(row.tenBoPhan),
    maChucVu: row.maChucVu == null ? null : String(row.maChucVu),
    tenChucVu: row.tenChucVu == null ? null : String(row.tenChucVu),
    soDienThoai: row.soDienThoai == null ? null : String(row.soDienThoai),
    diaChiThuongTru: row.diaChiThuongTru == null ? null : String(row.diaChiThuongTru),
    diaChiLienHe: row.diaChiLienHe == null ? null : String(row.diaChiLienHe),
  };
  picker.value = false;
  error.value = '';
}

async function submit() {
  if (saving.value || loading.value) return;
  submitted.value = true;
  if (!employee.value || Object.keys(errors.value).length) {
    await nextTick();
    formElement.value?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    return;
  }
  saving.value = true;
  error.value = '';
  const maNV = employee.value.maNV;
  const updating = edit.value;
  try {
    await saveDeclaration(maNV, declarationPayload(form.value, original.value), updating);
    if (
      route.name === (updating ? 'insurance-declaration-edit' : 'insurance-declaration-create') &&
      (!updating || code.value === maNV)
    )
      await router.push({ ...back, query: { saved: updating ? 'updated' : 'created' } });
  } catch (cause) {
    error.value = recordError(cause, 'Không thể lưu tờ khai BHXH. Vui lòng thử lại.');
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <section class="bhxh-workspace bhxh-declaration">
    <RouterLink
      :to="back"
      class="bhxh-back"
    >
      <i
        class="pi pi-arrow-left"
        aria-hidden="true"
      /> Hồ sơ BHXH
    </RouterLink>
    <header class="bhxh-heading">
      <div>
        <span class="bhxh-eyebrow">Bảo hiểm xã hội · TK1-TS</span>
        <h1>{{ title }}</h1>
        <p>
          {{
            edit
              ? 'Điều chỉnh thông tin kê khai của nhân viên trong hồ sơ đã lưu.'
              : 'Chọn nhân viên và điền thông tin tham gia bảo hiểm.'
          }}
        </p>
      </div>
    </header>
    <p
      v-if="loading"
      class="bhxh-state"
      role="status"
    >
      Đang tải tờ khai…
    </p>
    <div
      v-else-if="loadError"
      class="bhxh-state"
    >
      <p role="alert">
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
      ref="formElement"
      novalidate
      @submit.prevent="submit"
    >
      <fieldset
        class="bhxh-form-shell"
        :disabled="saving"
      >
        <legend class="sr-only">
          {{ title }}
        </legend>
        <section
          class="bhxh-card bhxh-form-card"
          aria-labelledby="bhxh-employee-heading"
        >
          <header class="bhxh-card-heading">
            <div>
              <h2 id="bhxh-employee-heading">
                1. Thông tin nhân viên
              </h2>
              <p>Thông tin được lấy từ hồ sơ nhân sự.</p>
            </div>
            <AppButton
              v-if="!edit"
              type="button"
              :label="employee ? 'Đổi nhân viên' : 'Tìm nhân viên'"
              icon="pi pi-search"
              outlined
              :aria-invalid="submitted && !employee"
              :aria-describedby="submitted && !employee ? 'bhxh-employee-error' : undefined"
              @click="picker = true"
            />
          </header>
          <p
            v-if="submitted && !employee"
            id="bhxh-employee-error"
            class="bhxh-error"
          >
            Chọn nhân viên để lập tờ khai.
          </p>
          <div class="bhxh-form-grid">
            <label
              v-for="field in employeeFields(employee)"
              :key="field.label"
            >
              {{ field.label }}
              <input
                type="text"
                :value="field.value ?? ''"
                disabled
                placeholder="—"
              >
            </label>
          </div>
        </section>
        <section
          class="bhxh-card bhxh-form-card"
          aria-labelledby="bhxh-declaration-heading"
        >
          <header class="bhxh-card-heading">
            <div>
              <h2 id="bhxh-declaration-heading">
                2. Thông tin kê khai
              </h2>
              <p>Chọn loại đăng ký và nhập các thông tin bảo hiểm liên quan.</p>
            </div>
          </header>
          <fieldset class="bhxh-registration">
            <legend>Đăng ký lần đầu</legend>
            <label><input
              v-model="form.dangKyLanDau"
              type="radio"
              name="registration"
              :value="true"
            >
              Có</label>
            <label><input
              v-model="form.dangKyLanDau"
              type="radio"
              name="registration"
              :value="false"
            >
              Không</label>
          </fieldset>
          <div class="bhxh-form-grid">
            <label v-if="!form.dangKyLanDau">
              Số sổ BHXH *
              <input
                v-model="form.soSoBHXH"
                inputmode="numeric"
                pattern="[0-9]{10}"
                required
                :aria-invalid="!!errors.soSoBHXH"
                :aria-describedby="errors.soSoBHXH ? 'bhxh-book-error' : undefined"
                placeholder="10 chữ số"
              >
              <small
                v-if="errors.soSoBHXH"
                id="bhxh-book-error"
                class="bhxh-error"
              >{{
                errors.soSoBHXH
              }}</small>
            </label>
            <label
              v-for="field in textFields"
              :key="field.key"
            >
              {{ field.label }}
              <input
                v-model="form[field.key]"
                :maxlength="field.max"
                :aria-invalid="!!errors[field.key]"
                :aria-describedby="errors[field.key] ? 'bhxh-error-' + field.key : undefined"
              >
              <small
                v-if="errors[field.key]"
                :id="'bhxh-error-' + field.key"
                class="bhxh-error"
              >{{
                errors[field.key]
              }}</small>
            </label>
            <div class="bhxh-province-field">
              <label for="bhxh-province">Tỉnh/thành phố</label>
              <Select
                v-model="form.tinhThanhPho"
                input-id="bhxh-province"
                :options="provinceOptions"
                option-label="tenGiaTri"
                option-value="maKey"
                placeholder="Chọn tỉnh/thành phố"
                filter
                filter-placeholder="Tìm theo tên tỉnh/thành phố"
                empty-message="Chưa có danh mục tỉnh/thành phố"
                empty-filter-message="Không tìm thấy tỉnh/thành phố"
                show-clear
                fluid
                :loading="provincesLoading"
                :disabled="saving || provincesLoading || provincesError"
                :invalid="!!errors.tinhThanhPho"
              />
              <small
                v-if="errors.tinhThanhPho"
                class="bhxh-error"
              >{{ errors.tinhThanhPho }}</small>
              <div v-if="provincesError">
                <small
                  class="bhxh-error"
                  role="alert"
                >Không tải được danh mục tỉnh/thành phố.</small>
                <AppButton
                  type="button"
                  label="Thử lại"
                  text
                  size="small"
                  :disabled="saving"
                  @click="loadProvinces"
                />
              </div>
            </div>
            <label>
              Ngày tham gia cơ quan
              <input
                v-model="form.ngayThamGiaCoQuan"
                type="date"
                :aria-invalid="!!errors.ngayThamGiaCoQuan"
                aria-describedby="bhxh-start-error"
              >
              <small
                v-if="errors.ngayThamGiaCoQuan"
                id="bhxh-start-error"
                class="bhxh-error"
              >{{
                errors.ngayThamGiaCoQuan
              }}</small>
            </label>
            <label>
              Ngày lập tờ khai
              <input
                v-model="form.ngayLapToKhai"
                type="date"
                :aria-invalid="!!errors.ngayLapToKhai"
                aria-describedby="bhxh-filing-error"
              >
              <small
                v-if="errors.ngayLapToKhai"
                id="bhxh-filing-error"
                class="bhxh-error"
              >{{
                errors.ngayLapToKhai
              }}</small>
            </label>
          </div>
        </section>
      </fieldset>
      <div class="bhxh-form-footer">
        <p
          v-if="error"
          role="alert"
          class="bhxh-error"
        >
          {{ error }}
        </p>
        <AppButton
          type="button"
          label="Hủy"
          severity="secondary"
          outlined
          :disabled="saving"
          @click="router.push(back)"
        />
        <AppButton
          type="submit"
          :label="edit ? 'Lưu cập nhật' : 'Lưu tờ khai'"
          icon="pi pi-check"
          :loading="saving"
        />
      </div>
    </form>
    <EmployeePickerDialog
      v-if="picker"
      :selected-code="employee?.maNV"
      @close="picker = false"
      @select="chooseEmployee"
    />
  </section>
</template>
