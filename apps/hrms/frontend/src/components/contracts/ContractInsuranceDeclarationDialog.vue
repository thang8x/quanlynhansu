<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import Dialog from 'primevue/dialog';
import InputText from 'primevue/inputtext';
import AppButton from '@/components/common/AppButton.vue';
import type { EmployeeDto } from '@/types/employee.type';
import type { CreateContractInput } from '@/types/contract-api';

const props = defineProps<{
  visible: boolean;
  contract: CreateContractInput;
  employee: EmployeeDto | null;
  contractId: string;
}>();
const emit = defineEmits<{ 'update:visible': [boolean] }>();
const adjusting = ref(false);
const insuranceNumber = ref('');
watch(
  () => [props.visible, props.employee],
  ([visible]) => {
    if (visible) insuranceNumber.value = String(props.employee?.soBaoHiemXaHoi ?? '').trim();
  },
);
const declarationLink = computed(() =>
  `/statutory/insurance/submissions/new?maNV=${encodeURIComponent(props.contract.maNhanVien)}&contractId=${encodeURIComponent(props.contractId)}&source=contract`,
);

watch(
  () => props.visible,
  (value) => {
    if (value) adjusting.value = false;
  },
);
</script>

<template>
  <Dialog
    :visible="visible"
    modal
    header="Cần khai báo bảo hiểm xã hội"
    :style="{ width: '720px', maxWidth: '95vw' }"
    @update:visible="emit('update:visible', $event)"
  >
    <p class="notice">Cần khai báo bảo hiểm xã hội cho nhân viên này.</p>
    <div class="insurance-fields">
      <label>
        Mã nhân viên
        <InputText :model-value="contract.maNhanVien" disabled />
      </label>
      <label>
        Họ tên
        <InputText :model-value="String(employee?.hoTen ?? '')" disabled />
      </label>
      <label>
        Loại hồ sơ
        <InputText :model-value="insuranceNumber ? 'Điều chỉnh đơn vị đóng BHXH' : 'Cấp mới'" disabled />
      </label>
      <label>
        Số bảo hiểm xã hội
        <InputText v-model="insuranceNumber" :disabled="!adjusting" />
      </label>
      <label>
        Bộ phận
        <InputText :model-value="String(employee?.tenBoPhan ?? employee?.maBoPhan ?? '')" disabled />
      </label>
      <label>
        Chức vụ
        <InputText :model-value="String(employee?.tenChucVu ?? employee?.maChucVu ?? '')" disabled />
      </label>
    </div>
    <template #footer>
      <AppButton
        label="Đóng"
        severity="secondary"
        outlined
        @click="emit('update:visible', false)"
      />
      <AppButton
        :label="adjusting ? 'Đang điều chỉnh' : 'Điều chỉnh'"
        severity="secondary"
        @click="adjusting = !adjusting"
      />
      <RouterLink :to="declarationLink" class="insurance-link" @click="emit('update:visible', false)">
        <AppButton label="Mở màn hình khai BHXH" icon="pi pi-external-link" />
      </RouterLink>
    </template>
  </Dialog>
</template>

<style scoped>
.notice {
  margin: 0 0 16px;
  color: #b42318;
  font-weight: 600;
}
.insurance-fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
.insurance-fields label {
  display: grid;
  gap: 6px;
  font-size: 13px;
}
.insurance-fields :deep(.p-inputtext) {
  width: 100%;
}
.insurance-link {
  text-decoration: none;
}
@media (max-width: 640px) {
  .insurance-fields {
    grid-template-columns: 1fr;
  }
}
</style>
