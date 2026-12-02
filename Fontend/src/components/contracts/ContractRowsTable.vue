<script setup lang="ts">
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import AppButton from '@/components/common/AppButton.vue';
import AppEmptyState from '@/components/common/AppEmptyState.vue';
import AppErrorState from '@/components/common/AppErrorState.vue';
import ContractStatusBadge from './ContractStatusBadge.vue';
import { contractDate, contractMoney } from '@/utils/contract';
import type { ContractDto } from '@/types/contract-api';
withDefaults(
  defineProps<{
    items: ContractDto[];
    total: number;
    page: number;
    pageSize: number;
    loading: boolean;
    error: string;
    showEmployee?: boolean;
    busy?: boolean;
  }>(),
  { showEmployee: false, busy: false },
);
defineEmits<{
  page: [event: { page: number; rows: number }];
  sort: [event: { sortField?: string; sortOrder?: number }];
  view: [record: ContractDto];
  retry: [];
  reset: [];
}>();
</script>
<template>
  <AppErrorState v-if="error" :error="error" @retry="$emit('retry')" />
  <DataTable
    v-else
    :value="items"
    data-key="id"
    lazy
    paginator
    :rows="pageSize"
    :total-records="total"
    :first="(page - 1) * pageSize"
    :rows-per-page-options="[10, 20, 50, 100]"
    :loading="loading"
    scrollable
    :scroll-height="showEmployee ? '560px' : '350px'"
    removable-sort
    :class="['contract-rows-table', { 'history-table': !showEmployee }]"
    @page="$emit('page', $event)"
    @sort="
      $emit('sort', {
        sortField: typeof $event.sortField === 'string' ? $event.sortField : undefined,
        sortOrder: $event.sortOrder ?? 0,
      })
    "
  >
    <Column v-if="showEmployee" field="maNhanVien" header="Mã NV" sortable style="min-width: 80px"
      ><template #body="{ data }"
        ><span class="employee-code">{{ data.maNhanVien }}</span></template
      ></Column
    >
    <Column
      v-if="showEmployee"
      field="tenNhanVien"
      header="Họ tên"
      sortable
      style="min-width: 165px"
    />
    <Column
      field="soHopDongLaoDong"
      header="Số hợp đồng"
      :sortable="showEmployee"
      style="min-width: 150px"
      ><template #body="{ data }"
        ><button type="button" class="table-link" :disabled="busy" @click="$emit('view', data)">
          {{ data.soHopDongLaoDong }}
        </button></template
      ></Column
    >
    <Column field="tenLoaiHopDong" header="Loại hợp đồng" style="min-width: 155px"
      ><template #body="{ data }">{{ data.tenLoaiHopDong || data.maLoaiHopDong }}</template></Column
    >
    <Column field="ngayKyHopDong" header="Ngày ký" :sortable="showEmployee" style="min-width: 105px"
      ><template #body="{ data }">{{ contractDate(data.ngayKyHopDong) }}</template></Column
    >
    <Column field="ngayBatDau" header="Bắt đầu" :sortable="showEmployee" style="min-width: 105px"
      ><template #body="{ data }">{{ contractDate(data.ngayBatDau) }}</template></Column
    >
    <Column field="ngayKetThuc" header="Kết thúc" :sortable="showEmployee" style="min-width: 115px"
      ><template #body="{ data }">{{
        data.ngayKetThuc ? contractDate(data.ngayKetThuc) : 'Không thời hạn'
      }}</template></Column
    >
    <Column
      field="luongCoBan"
      header="Lương cơ bản (₫)"
      header-class="money-heading"
      style="min-width: 170px"
      ><template #body="{ data }"
        ><span class="contract-money">{{ contractMoney(data.luongCoBan) }}</span></template
      ></Column
    >
    <Column
      field="tongThuNhap"
      header="Tổng thu nhập (₫)"
      header-class="money-heading"
      style="min-width: 195px"
      ><template #body="{ data }"
        ><span class="contract-money income">{{ contractMoney(data.tongThuNhap) }}</span></template
      ></Column
    >
    <Column field="trangThaiHopDong" header="Trạng thái" style="min-width: 110px"
      ><template #body="{ data }"
        ><ContractStatusBadge
          :status="data.trangThaiHopDong"
          :label="data.tenTrangThaiHopDong" /></template
    ></Column>
    <Column header="Thao tác" style="min-width: 80px"
      ><template #body="{ data }"
        ><AppButton
          icon="pi pi-eye"
          label="Xem"
          text
          size="small"
          :disabled="busy"
          @click="$emit('view', data)" /></template
    ></Column>
    <template #empty
      ><AppEmptyState v-if="!loading" @reset="$emit('reset')" /><span v-else
        >Đang tải hợp đồng...</span
      ></template
    >
  </DataTable>
</template>
<style scoped>
.contract-rows-table {
  font-size: 12px;
}
.contract-rows-table :deep(th) {
  font-size: 11px;
  white-space: nowrap;
  background: var(--p-surface-50);
  padding: 12px;
}
.contract-rows-table :deep(td) {
  font-size: 13px;
  padding: 11px 12px;
  white-space: nowrap;
}
.contract-money {
  display: block;
  text-align: right;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
  font-weight: 500;
}
.income {
  color: var(--p-primary-700);
  font-weight: 600;
}
.employee-code {
  font-family: ui-monospace, monospace;
  font-size: 12px;
}
.table-link {
  background: none;
  border: 0;
  padding: 0;
  color: var(--p-primary-600);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  text-align: left;
}
.table-link:hover {
  text-decoration: underline;
}
.history-table {
  border: 1px solid var(--p-surface-200);
  border-radius: 8px;
  overflow: hidden;
}
.contract-rows-table :deep(.p-paginator) {
  border-top: 1px solid var(--p-surface-100);
  font-size: 12px;
}
</style>
