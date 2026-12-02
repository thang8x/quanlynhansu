<script setup lang="ts">
import { getApiErrorMessage } from '@/utils/error-message';
import { onMounted, ref, watch, onBeforeUnmount } from 'vue';
import InputNumber from 'primevue/inputnumber';
import AppButton from '@/components/common/AppButton.vue';
import type { EmployeeDecisionChange } from '@/types/employee-decision';
import type { DecisionSalaryComponent, DecisionSalaryDto } from '@/types/decision-api';
import { employeeDecisionService as service } from '@/services/modules/employee-decision.service';
import { decisionMoney } from './decision-domain';
const props = defineProps<{ change: EmployeeDecisionChange; disabled: boolean }>();
const catalog = ref<DecisionSalaryComponent[]>([]),
  baseline = ref<DecisionSalaryDto[]>([]),
  selected = ref(''),
  loading = ref(false),
  error = ref('');
let sequence = 0;
async function load() {
  const request = ++sequence;
  loading.value = true;
  error.value = '';
  try {
    const [types, salary] = await Promise.all([
      service.salaryComponents(),
      service.salarySnapshot(props.change.employeeId, props.change.effectiveDate),
    ]);
    if (request !== sequence) return;
    catalog.value = types;
    baseline.value = salary;
  } catch (cause) {
    if (request === sequence)
      error.value = cause instanceof Error ? cause.message : 'Không tải được dữ liệu lương.';
  } finally {
    if (request === sequence) loading.value = false;
  }
}
function sync() {
  const rows = props.change.salaryDetails || [];
  props.change.before.components = Object.fromEntries(
    rows
      .filter((row) => row.cachTinhCu === 'CO_DINH')
      .map((row) => [row.maThanhPhanLuong || row.thanhPhanLuongId, row.giaTriCu]),
  );
  props.change.after.components = Object.fromEntries(
    rows
      .filter((row) => row.cachTinhMoi === 'CO_DINH')
      .map((row) => [row.maThanhPhanLuong || row.thanhPhanLuongId, row.giaTriMoi]),
  );
  props.change.before.hasPercentage = rows.some((row) => row.cachTinhCu === 'TY_LE');
  props.change.after.hasPercentage = rows.some((row) => row.cachTinhMoi === 'TY_LE');
  const codes = catalog.value.filter((type) => type.tinhDongBHXH).map((type) => type.maThanhPhan);
  props.change.before.insuranceCodes = codes;
  props.change.after.insuranceCodes = codes;
}
function add() {
  if (props.disabled || loading.value || error.value) return;
  const component = catalog.value.find((row) => row.id === selected.value);
  if (!component) return;
  const current = baseline.value.find((row) => row.thanhPhanLuongId === component.id);
  const row: DecisionSalaryDto = {
    id: '',
    thanhPhanLuongId: component.id,
    maThanhPhanLuong: component.maThanhPhan,
    tenThanhPhanLuong: component.tenThanhPhan,
    giaTriCu: current?.giaTriCu ?? 0,
    giaTriMoi: current?.giaTriCu ?? 0,
    cachTinhCu: current?.cachTinhCu || 'CO_DINH',
    cachTinhMoi: current?.cachTinhCu || 'CO_DINH',
    donViGiaTriCu: current?.donViGiaTriCu || 'V',
    donViGiaTriMoi: current?.donViGiaTriCu || 'V',
    mucTinhHangMucCuId: current?.mucTinhHangMucCuId || null,
    mucTinhHangMucMoiId: current?.mucTinhHangMucCuId || null,
    ngayBatDau: props.change.effectiveDate,
    ngayKetThuc: null,
  };
  (props.change.salaryDetails ||= []).push(row);
  selected.value = '';
  sync();
}
watch(() => props.change.employeeId, load);
watch(() => props.change.salaryDetails, sync, { deep: true });
onMounted(load);
onBeforeUnmount(() => {
  ++sequence;
});
</script>
<template>
  <div class="ed-stack">
    <p class="ed-note">
      Chọn thành phần lương thực tế để lập chi tiết điều chỉnh. Giá trị cũ lấy theo lịch sử lương
      tại ngày hiệu lực; thành phần chưa có lịch sử khởi tạo bằng 0. Dòng tỷ lệ hiển thị theo %,
      chưa quy đổi thành tiền.
    </p>
    <p v-if="loading" role="status">Đang tải thành phần và lịch sử lương...</p>
    <div v-if="error" class="ed-error" role="alert">
      {{ getApiErrorMessage(error) }}<AppButton label="Tải lại dữ liệu lương" @click="load" />
    </div>
    <p v-if="!loading && !error && !catalog.length" class="ed-note">
      Chưa có thành phần lương đang hoạt động.
    </p>
    <div class="ed-actions">
      <select
        v-model="selected"
        aria-label="Thành phần lương"
        :disabled="disabled || loading || !!error"
        style="max-width: 340px"
      >
        <option value="">Chọn thành phần lương</option>
        <option v-for="row in catalog" :key="row.id" :value="row.id">
          {{ row.maThanhPhan }} — {{ row.tenThanhPhan }}
        </option></select
      ><AppButton
        label="Thêm điều chỉnh"
        size="small"
        :disabled="disabled || !selected || loading || !!error"
        @click="add"
      />
    </div>
    <p v-if="!change.salaryDetails?.length" class="ed-empty">Chưa có chi tiết điều chỉnh lương.</p>
    <section
      v-for="(row, index) in change.salaryDetails"
      :key="row.id || index"
      class="ed-card salary-detail"
    >
      <div class="ed-actions">
        <strong>{{ row.tenThanhPhanLuong || row.maThanhPhanLuong || row.thanhPhanLuongId }}</strong
        ><AppButton
          label="Bỏ dòng"
          size="small"
          severity="danger"
          text
          :disabled="disabled"
          @click="change.salaryDetails!.splice(index, 1)"
        />
      </div>
      <div class="salary-fields">
        <label class="ed-field"
          >Giá trị cũ<input
            :value="row.cachTinhCu === 'TY_LE' ? row.giaTriCu + ' %' : decisionMoney(row.giaTriCu)"
            readonly
        /></label>
        <label class="ed-field"
          >Cách tính mới<select
            v-model="row.cachTinhMoi"
            :disabled="disabled"
            @change="row.donViGiaTriMoi = row.cachTinhMoi === 'TY_LE' ? 'P' : 'V'"
          >
            <option value="CO_DINH">Cố định (VND)</option>
            <option value="TY_LE">Tỷ lệ (%)</option>
          </select></label
        >
        <label class="ed-field"
          >Giá trị mới<InputNumber
            v-model="row.giaTriMoi"
            locale="vi-VN"
            :min="0"
            :max-fraction-digits="2"
            :disabled="disabled"
        /></label>
        <label class="ed-field"
          >Ngày bắt đầu<input v-model="row.ngayBatDau" type="date" :disabled="disabled"
        /></label>
        <label class="ed-field"
          >Ngày kết thúc<input
            :value="row.ngayKetThuc || ''"
            type="date"
            :disabled="disabled"
            @input="row.ngayKetThuc = ($event.target as HTMLInputElement).value || null"
        /></label>
        <label class="ed-field" style="grid-column: 1/-1"
          >Lý do điều chỉnh<input v-model="row.lyDoDieuChinh" maxlength="500" :disabled="disabled"
        /></label>
      </div>
    </section>
  </div>
</template>
<style scoped>
.salary-detail {
  padding: 14px !important;
}
.salary-fields {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 240px));
  gap: 12px;
  margin-top: 12px;
}
.salary-fields :deep(input),
.salary-fields select {
  min-width: 0;
  width: 100%;
}
</style>
