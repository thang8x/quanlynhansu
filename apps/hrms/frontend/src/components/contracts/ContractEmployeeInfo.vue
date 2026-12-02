<script setup lang="ts">
import { computed } from 'vue';
import AppButton from '@/components/common/AppButton.vue';
import { contractDate } from '@/utils/contract';
import { genderLabels } from '@/utils/recruitment';
import type { EmployeeDto } from '@/types/employee.type';
const props = defineProps<{ employee?: EmployeeDto; loading?: boolean; error?: string }>();
const emit = defineEmits<{ retry: [] }>();
const fields = computed(() => {
  const employee = props.employee;
  const text = (key: string) => String(employee?.[key] ?? '').trim();
  const fullName =
    text('hoTen') || [text('ho'), text('tenDem'), text('ten')].filter(Boolean).join(' ');
  return [
    { label: 'Họ và tên nhân viên', value: fullName },
    { label: 'Giới tính', value: genderLabels[text('gioiTinh').toUpperCase()] || text('gioiTinh') },
    { label: 'Ngày sinh', value: contractDate(text('ngaySinh').slice(0, 10)) },
    { label: 'Email', value: text('email'), wide: true },
    { label: 'Số điện thoại', value: text('soDienThoai'), wide: true },
    { label: 'Địa chỉ', value: text('diaChiThuongTru') || text('diaChiLienHe'), full: true },
  ];
});
</script>
<template>
  <div class="contract-employee-info" :aria-busy="loading">
    <h3><i class="pi pi-user" aria-hidden="true" /> Thông tin nhân viên</h3>
    <p v-if="loading" role="status">Đang tải thông tin nhân viên...</p>
    <div v-else-if="error" class="employee-info-error" role="alert">
      <span>{{ error }}</span>
      <AppButton type="button" label="Tải lại" text @click="emit('retry')" />
    </div>
    <p v-else-if="!employee">Chọn nhân viên để xem thông tin.</p>
    <dl v-else class="employee-info-fields">
      <div
        v-for="field in fields"
        :key="field.label"
        :class="{ wide: field.wide, full: field.full }"
      >
        <dt>{{ field.label }}</dt>
        <dd>{{ field.value || '—' }}</dd>
      </div>
    </dl>
  </div>
</template>
<style scoped>
.contract-employee-info {
  container-type: inline-size;
  padding: 16px;
  border: 1px solid #e8edf3;
  border-radius: 10px;
  background: #f8fafc;
}
h3 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 14px;
  color: #475569;
  font-size: 13px;
  font-weight: 600;
}
h3 i {
  color: #0067c0;
}
p {
  margin: 0;
  color: #64748b;
  font-size: 13px;
}
.employee-info-fields {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 16px;
  margin: 0;
}
.employee-info-fields > div {
  grid-column: span 2;
  min-width: 0;
}
.employee-info-fields > .wide {
  grid-column: span 3;
}
.employee-info-fields > .full {
  grid-column: 1 / -1;
}
dt {
  margin-bottom: 6px;
  color: #64748b;
  font-size: 12px;
}
.employee-info-fields dd {
  margin: 0;
  padding: 0;
  background: transparent;
  border-radius: 0;
  color: #334155;
  font-size: 14px;
  line-height: 1.5;
  overflow-wrap: anywhere;
}
.employee-info-error {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  color: #b42318;
  font-size: 13px;
}
@container (max-width: 460px) {
  .employee-info-fields {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .employee-info-fields > div,
  .employee-info-fields > .wide {
    grid-column: span 1;
  }
}
@container (max-width: 300px) {
  .employee-info-fields {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
