<script setup lang="ts">
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import AppStatusBadge from '@/components/common/AppStatusBadge.vue';
import { contractDate, contractMoney } from '@/utils/contract';
import { employeeContractStatus } from '@/utils/employee-contract';
import type { EmployeeContract } from '@/types/contract-api';

const props = defineProps<{
  contracts: EmployeeContract[];
  selectedContractId?: string;
}>();

function contractRowClass(item: EmployeeContract) {
  return { 'selected-contract-row': item.id === props.selectedContractId };
}

function severity(status: string) {
  if (status === 'ACTIVE' || status === '4') return 'success';
  if (['EXP', 'UNACTIVE', '5', '6', '7'].includes(status)) return 'danger';
  if (status === 'SIGNED' || status === '3') return 'info';
  return 'warning';
}
</script>

<template>
  <section class="profile-panel contract-history-panel">
    <header class="contract-history-heading">
      <div>
        <span class="contract-history-eyebrow">CÔNG VIỆC &amp; CHẾ ĐỘ</span>
        <h2>Lịch sử hợp đồng</h2>
        <p>Danh sách hợp đồng lao động của nhân viên, sắp xếp theo ngày ký mới nhất.</p>
      </div>
      <span class="contract-history-count">
        <i class="pi pi-file" aria-hidden="true" />
        {{ contracts.length }} hợp đồng
      </span>
    </header>
    <DataTable
      :value="contracts"
      data-key="id"
      scrollable
      size="small"
      class="contract-history-table"
      :row-class="contractRowClass"
      :table-style="{ minWidth: '1000px' }"
    >
      <template #empty>
        <div class="contract-history-empty">
          <span class="contract-history-empty-icon"><i class="pi pi-file" aria-hidden="true" /></span>
          <strong>Chưa có lịch sử hợp đồng</strong>
          <span>Các hợp đồng của nhân viên sẽ hiển thị tại đây.</span>
        </div>
      </template>
      <Column field="soHopDongLaoDong" header="Số hợp đồng" />
      <Column header="Loại hợp đồng">
        <template #body="{ data }">
          {{ data.tenLoaiHopDong || data.maLoaiHopDong || '—' }}
        </template>
      </Column>
      <Column header="Chức vụ / Bộ phận">
        <template #body="{ data }">
          <span class="contract-history-role">{{ data.tenChucVu || data.maChucVu || '—' }}</span>
          <small>{{ data.tenBoPhan || data.maBoPhan || 'Chưa có bộ phận' }}</small>
        </template>
      </Column>
      <Column header="Thời hạn">
        <template #body="{ data }">
          <span>{{ contractDate(data.ngayBatDau) }}</span>
          <small>đến {{ contractDate(data.ngayKetThuc) }}</small>
        </template>
      </Column>
      <Column header="Ngày ký">
        <template #body="{ data }">{{ contractDate(data.ngayKyHopDong) }}</template>
      </Column>
      <Column header="Tổng thu nhập" class="contract-history-amount">
        <template #body="{ data }">{{ contractMoney(data.tongThuNhap) }} ₫</template>
      </Column>
      <Column header="Trạng thái">
        <template #body="{ data }">
          <AppStatusBadge
            :label="employeeContractStatus(data)"
            :severity="severity(data.trangThaiHopDong)"
          />
          <small v-if="data.id === selectedContractId" class="contract-history-current">
            Hợp đồng được ưu tiên
          </small>
        </template>
      </Column>
    </DataTable>
  </section>
</template>

<style scoped>
.contract-history-panel {
  display: grid;
  gap: 20px;
  width: 100%;
  min-width: 0;
  max-width: 100%;
  padding: 22px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  background: #fff;
}
.contract-history-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}
.contract-history-eyebrow {
  color: #0369a1;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
}
.contract-history-heading h2 {
  margin: 7px 0 5px;
  color: #0f172a;
  font-size: 19px;
}
.contract-history-heading p {
  margin: 0;
  color: #64748b;
  font-size: 12px;
}
.contract-history-count {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: 7px;
  padding: 8px 11px;
  border: 1px solid #dbeafe;
  border-radius: 999px;
  background: #eff6ff;
  color: #1d4ed8;
  font-size: 11px;
  font-weight: 600;
}
.contract-history-role {
  display: block;
  font-weight: 600;
}
.contract-history-table small {
  display: block;
  margin-top: 4px;
  color: #64748b;
  font-size: 11px;
}
.contract-history-panel :deep(.p-datatable) {
  width: 100%;
  min-width: 0;
  max-width: 100%;
}
.contract-history-panel :deep(.p-datatable-table-container) {
  width: 100%;
  min-width: 0;
  max-width: 100%;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scrollbar-color: #94a3b8 #f1f5f9;
  scrollbar-width: thin;
}
.contract-history-panel :deep(.p-datatable-table-container::-webkit-scrollbar) {
  height: 8px;
}
.contract-history-panel :deep(.p-datatable-table-container::-webkit-scrollbar-track) {
  border-radius: 999px;
  background: #f1f5f9;
}
.contract-history-panel :deep(.p-datatable-table-container::-webkit-scrollbar-thumb) {
  border: 2px solid #f1f5f9;
  border-radius: 999px;
  background: #94a3b8;
}
.contract-history-current {
  color: #047857 !important;
  font-weight: 600;
}
.contract-history-empty {
  display: grid;
  justify-items: center;
  gap: 8px;
  padding: 38px 20px;
  color: #64748b;
  font-size: 12px;
}
.contract-history-empty strong {
  color: #334155;
  font-size: 14px;
}
.contract-history-empty-icon {
  display: grid;
  width: 40px;
  height: 40px;
  place-items: center;
  border-radius: 50%;
  background: #f1f5f9;
  color: #64748b;
  font-size: 16px;
}
:deep(.selected-contract-row > td) {
  background: #f0fdf4 !important;
}
@media (max-width: 640px) {
  .contract-history-panel {
    padding: 16px;
  }
  .contract-history-heading {
    flex-direction: column;
  }
}
</style>
