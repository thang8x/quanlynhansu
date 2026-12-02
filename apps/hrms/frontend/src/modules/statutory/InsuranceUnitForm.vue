<script setup lang="ts">
import { computed, ref, useId } from 'vue';
import Select from 'primevue/select';
import AppButton from '@/components/common/AppButton.vue';
import type { MasterCode } from '@/types/employee.type';
import {
  unitLevels,
  unitStatuses,
  unitTextFields,
  type InsuranceUnit,
  type InsuranceUnitInput,
} from './insurance-units';

const props = defineProps<{
  unit?: InsuranceUnit;
  parent?: InsuranceUnit;
  provinces: MasterCode[];
  provincesLoading: boolean;
  provincesError: boolean;
  busy: boolean;
  error: string;
}>();
const emit = defineEmits<{
  save: [input: InsuranceUnitInput];
  cancel: [];
  retryProvinces: [];
}>();

const originalSync = props.unit?.ngayDongBo;
const syncTime = originalSync ? new Date(originalSync).toISOString().slice(0, 16) : '';
const form = ref({
  maDonVi: props.unit?.maDonVi ?? '',
  tenDonVi: props.unit?.tenDonVi ?? '',
  capDonVi: props.unit?.capDonVi ?? '',
  tenTinhThanh: props.unit?.tenTinhThanh ?? null,
  trangThai: props.unit?.trangThai ?? 'ACTIVE',
  maCoQuanBHXH: props.unit?.maCoQuanBHXH ?? '',
  maDinhDanhLienThong: props.unit?.maDinhDanhLienThong ?? '',
  diaChi: props.unit?.diaChi ?? '',
  dienThoai: props.unit?.dienThoai ?? '',
  email: props.unit?.email ?? '',
  ngayHieuLuc: props.unit?.ngayHieuLuc ?? '',
  ngayHetHieuLuc: props.unit?.ngayHetHieuLuc ?? '',
  nguonDuLieu: props.unit?.nguonDuLieu ?? '',
  ngayDongBo: syncTime,
});
const localError = ref('');
const provinceId = useId();
const provinceOptions = computed(() => {
  const code = form.value.tenTinhThanh;
  return code && !props.provinces.some((province) => province.maKey === code)
    ? [{ maKey: code, tenGiaTri: code }, ...props.provinces]
    : props.provinces;
});
const optional = (value: string) => value.trim() || null;

function submit() {
  if (props.busy) return;
  const values = form.value;
  localError.value = '';
  if (!values.maDonVi.trim() || !values.tenDonVi.trim()) {
    localError.value = 'Nhập mã và tên đơn vị.';
    return;
  }
  if (values.ngayHieuLuc && values.ngayHetHieuLuc && values.ngayHetHieuLuc < values.ngayHieuLuc) {
    localError.value = 'Ngày hết hiệu lực phải từ ngày hiệu lực trở đi.';
    return;
  }
  emit('save', {
    ...values,
    maDonVi: values.maDonVi.trim(),
    tenDonVi: values.tenDonVi.trim(),
    idDonViCha: props.unit ? props.unit.idDonViCha : (props.parent?.id ?? null),
    maCoQuanBHXH: optional(values.maCoQuanBHXH),
    maDinhDanhLienThong: optional(values.maDinhDanhLienThong),
    diaChi: optional(values.diaChi),
    dienThoai: optional(values.dienThoai),
    email: optional(values.email),
    nguonDuLieu: optional(values.nguonDuLieu),
    ngayHieuLuc: values.ngayHieuLuc || null,
    ngayHetHieuLuc: values.ngayHetHieuLuc || null,
    ngayDongBo:
      values.ngayDongBo === syncTime
        ? (originalSync ?? null)
        : values.ngayDongBo
          ? new Date(values.ngayDongBo + 'Z').toISOString()
          : null,
  });
}
</script>

<template>
  <form
    class="bhxh-unit-form"
    @submit.prevent="submit"
  >
    <p class="bhxh-unit-meta">
      Đơn vị cha:
      <strong>{{
        parent?.tenDonVi ?? (unit?.idDonViCha ? '#' + unit.idDonViCha : 'Đơn vị gốc')
      }}</strong>
    </p>
    <fieldset
      class="bhxh-form-shell bhxh-form-grid"
      :disabled="busy"
    >
      <label
        v-for="field in unitTextFields"
        :key="field.key"
      >
        {{ field.label }}{{ 'required' in field ? ' *' : '' }}
        <input
          v-model="form[field.key]"
          :type="'type' in field ? field.type : 'text'"
          :maxlength="field.max"
          :required="'required' in field"
          :pattern="'pattern' in field ? field.pattern : undefined"
        >
      </label>
      <label>
        Cấp đơn vị *
        <select
          v-model="form.capDonVi"
          required
        >
          <option
            value=""
            disabled
          >Chọn cấp đơn vị</option>
          <option
            v-for="(label, value) in unitLevels"
            :key="value"
            :value="value"
          >
            {{ label }}
          </option>
        </select>
      </label>
      <label>
        Trạng thái
        <select v-model="form.trangThai">
          <option
            v-for="(label, value) in unitStatuses"
            :key="value"
            :value="value"
          >
            {{ label }}
          </option>
        </select>
      </label>
      <div class="bhxh-province-field">
        <label :for="provinceId">Tỉnh / Thành phố</label>
        <Select
          v-model="form.tenTinhThanh"
          :input-id="provinceId"
          :options="provinceOptions"
          option-label="tenGiaTri"
          option-value="maKey"
          placeholder="Chọn tỉnh / thành phố"
          filter
          show-clear
          fluid
          :loading="provincesLoading"
          :disabled="busy || provincesLoading || provincesError"
        />
        <div v-if="provincesError">
          <small
            class="bhxh-error"
            role="alert"
          >Không tải được danh mục tỉnh thành.</small>
          <AppButton
            type="button"
            label="Thử lại"
            size="small"
            text
            @click="emit('retryProvinces')"
          />
        </div>
      </div>
      <label>Ngày hiệu lực <input
        v-model="form.ngayHieuLuc"
        type="date"
      ></label>
      <label>Ngày hết hiệu lực
        <input
          v-model="form.ngayHetHieuLuc"
          type="date"
          :min="form.ngayHieuLuc || undefined"
        ></label>
      <label>Thời điểm đồng bộ (UTC) <input
        v-model="form.ngayDongBo"
        type="datetime-local"
      ></label>
    </fieldset>
    <p
      v-if="localError || error"
      class="bhxh-error"
      role="alert"
    >
      {{ localError || error }}
    </p>
    <div class="bhxh-form-footer">
      <AppButton
        type="button"
        label="Hủy"
        outlined
        severity="secondary"
        :disabled="busy"
        @click="emit('cancel')"
      />
      <AppButton
        type="submit"
        :label="unit ? 'Lưu cập nhật' : 'Thêm đơn vị'"
        icon="pi pi-check"
        :loading="busy"
      />
    </div>
  </form>
</template>
