<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import AppButton from '@/components/common/AppButton.vue';
import type { HrRecord } from '@/types/common';
import { monthBounds, type PayrollPreview } from './payroll-preview';
import type { AttendancePeriod } from '@/modules/attendance-periods/period.types';
import type { PayrollPeriod } from '@/services/modules/payroll-period.service';
import ServiceChargeWorkspace from '@/views/service-charge/ServiceChargeWorkspace.vue';
const props = defineProps<{
  period: string;
  preview: PayrollPreview;
  employees: HrRecord[];
  editable: boolean;
  loading: boolean;
  initialSection?: string;
  payroll: PayrollPeriod | null;
  attendance: AttendancePeriod | null;
  saving: boolean;
}>();
const emit = defineEmits<{ 'save-period': [currency: string] }>();
const section = ref('period'),
  currencyCode = ref('VND'),
  error = ref('');
const menu = [
  { key: 'period', label: 'Thiết lập kỳ lương', icon: 'pi-calendar' },
  { key: 'svc', label: 'Service Charge', icon: 'pi-users' },
];
const exists = computed(() => props.payroll != null);
const setupEditable = computed(
  () => props.editable && (!props.payroll || props.payroll.tinhTrang === 'TAO_MOI'),
);
const attendanceDates = computed(() =>
  props.attendance
    ? { from: props.attendance.tuNgay.slice(0, 10), to: props.attendance.denNgay.slice(0, 10) }
    : monthBounds(props.period),
);
watch(
  () => props.payroll,
  () => {
    currencyCode.value = props.payroll?.tienTe.trim() || 'VND';
  },
  { immediate: true },
);
watch(
  () => props.initialSection,
  (value) => {
    section.value = value === 'svc' && exists.value ? 'svc' : 'period';
  },
  { immediate: true },
);
watch(
  () => props.period,
  () => {
    section.value = 'period';
    error.value = '';
  },
);
function select(key: string) {
  if (key !== 'period' && !exists.value) return;
  section.value = key;
  error.value = '';
}
function save() {
  if (!setupEditable.value || props.saving || props.loading || section.value !== 'period') return;
  error.value = '';
  if (!/^[A-Z]{3}$/.test(currencyCode.value.trim().toUpperCase())) {
    error.value = 'Mã tiền tệ gồm 3 chữ cái.';
    return;
  }
  emit('save-period', currencyCode.value.trim().toUpperCase());
}
</script>
<template>
  <div class="payroll-setup-container">
    <div class="payroll-setup-layout">
      <nav class="payroll-setup-menu" aria-label="Thiết lập kỳ lương">
        <button
          v-for="item in menu"
          :key="item.key"
          type="button"
          :disabled="item.key !== 'period' && !exists"
          :aria-current="section === item.key ? 'page' : undefined"
          @click="select(item.key)"
        >
          <i class="pi" :class="item.icon" aria-hidden="true" /><span>{{ item.label }}</span
          ><i v-if="item.key !== 'period' && !exists" class="pi pi-lock" aria-hidden="true" />
        </button>
      </nav>
      <form v-if="section === 'period'" class="payroll-setup-content" @submit.prevent="save">
        <header>
          <h3>Thiết lập kỳ lương</h3>
          <p v-if="!exists">Tạo kỳ lương để bắt đầu xử lý và phân bổ Service Charge.</p>
          <p v-else-if="!editable">Kỳ lương đang ở chế độ xem.</p>
          <p v-else-if="!setupEditable">
            Chỉ được sửa thiết lập khi kỳ lương ở trạng thái tạo mới.
          </p>
        </header>
        <p v-if="error" class="payroll-error" role="alert">{{ error }}</p>
        <div class="payroll-form">
          <p v-if="!attendance && !loading" class="payroll-muted">
            Kỳ chấm công sẽ được tạo tự động cho tháng {{ period }} khi lưu thiết lập.
          </p>
          <label
            >Tiền tệ<input
              v-model="currencyCode"
              maxlength="3"
              :disabled="!setupEditable || saving || loading"
              required
          /></label>
          <label>Từ ngày<input :value="attendanceDates.from" type="date" disabled /></label>
          <label>Đến ngày<input :value="attendanceDates.to" type="date" disabled /></label>
        </div>
        <footer class="payroll-actions">
          <AppButton
            type="submit"
            :label="exists ? 'Lưu thiết lập' : 'Tạo kỳ lương'"
            icon="pi pi-check"
            :loading="saving"
            :disabled="!setupEditable || loading || saving"
          />
        </footer>
      </form>
      <section v-show="section === 'svc'" class="payroll-setup-content">
        <header><h3>Service Charge</h3></header>
        <ServiceChargeWorkspace
          v-if="payroll"
          :key="period + '-' + payroll.id"
          :period="period"
          :payroll-id="payroll.id"
          :editable="editable"
          embedded
        />
      </section>
    </div>
  </div>
</template>
