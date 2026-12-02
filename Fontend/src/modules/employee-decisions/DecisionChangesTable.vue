<script setup lang="ts">
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import type { EmployeeDecisionChange } from '@/types/employee-decision';
import { decisionMoney } from './decision-domain';
defineProps<{ changes: EmployeeDecisionChange[] }>();
</script>
<template>
  <DataTable :value="changes" data-key="employeeId" scrollable
    ><Column header="Mã NV"
      ><template #body="{ data }"
        ><span class="font-mono">{{ data.employeeId }}</span></template
      ></Column
    ><Column header="Họ tên" style="min-width: 170px"
      ><template #body="{ data }">{{ data.employee?.name || data.employeeId }}</template></Column
    ><Column header="Bộ phận / Chức vụ cũ → mới" style="min-width: 240px"
      ><template #body="{ data }"
        >{{ data.before.department }} · {{ data.before.position }} → {{ data.after.department }} ·
        {{ data.after.position }}</template
      ></Column
    ><Column header="Chi tiết lương" style="min-width: 240px"
      ><template #body="{ data }"
        ><div v-for="row in data.salaryDetails" :key="row.id || row.thanhPhanLuongId">
          {{ row.tenThanhPhanLuong || row.maThanhPhanLuong }}:
          {{ row.donViGiaTriCu === 'P' ? row.giaTriCu + ' %' : decisionMoney(row.giaTriCu) }} →
          {{ row.donViGiaTriMoi === 'P' ? row.giaTriMoi + ' %' : decisionMoney(row.giaTriMoi) }}
        </div>
        <span v-if="!data.salaryDetails?.length">Không có điều chỉnh lương</span></template
      ></Column
    >
  </DataTable>
</template>
