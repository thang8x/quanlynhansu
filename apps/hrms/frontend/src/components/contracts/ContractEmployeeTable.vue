<script setup lang="ts">
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import AppButton from '@/components/common/AppButton.vue';
import AppEmptyState from '@/components/common/AppEmptyState.vue';
import AppErrorState from '@/components/common/AppErrorState.vue';
import AppStatusBadge from '@/components/common/AppStatusBadge.vue';
import ContractStatusBadge from './ContractStatusBadge.vue';
import { contractDate } from '@/utils/contract';
import type { ContractEmployeeRow, ContractDto } from '@/types/contract-api';
defineProps<{
  items: ContractEmployeeRow[];
  total: number;
  page: number;
  pageSize: number;
  loading: boolean;
  error: string;
  selected?: ContractEmployeeRow | null;
  busy: boolean;
}>();
const emit = defineEmits<{
  select: [row: ContractEmployeeRow];
  page: [event: { page: number; rows: number }];
  sort: [event: { sortField?: string; sortOrder?: number }];
  view: [record: Pick<ContractDto, 'id' | 'maNhanVien'>];
  retry: [];
  reset: [];
}>();
</script>
<template>
  <AppErrorState v-if="error" :error="error" @retry="emit('retry')" />
  <DataTable
    v-else
    :value="items"
    data-key="maNhanVien"
    :selection="selected"
    selection-mode="single"
    :meta-key-selection="false"
    lazy
    paginator
    :rows="pageSize"
    :total-records="total"
    :first="(page - 1) * pageSize"
    :rows-per-page-options="[10, 20, 50, 100]"
    :loading="loading"
    scrollable
    scroll-height="320px"
    removable-sort
    class="employee-contract-table"
    @row-select="emit('select', $event.data)"
    @page="emit('page', $event)"
    @sort="
      emit('sort', {
        sortField: typeof $event.sortField === 'string' ? $event.sortField : undefined,
        sortOrder: $event.sortOrder ?? 0,
      })
    "
  >
    <Column field="maNhanVien" header="Mã nhân viên" sortable style="min-width: 105px"
      ><template #body="{ data }"
        ><button
          class="employee-code"
          type="button"
          :aria-pressed="selected?.maNhanVien === data.maNhanVien"
          @click.stop="emit('select', data)"
        >
          {{ data.maNhanVien }}
        </button></template
      ></Column
    >
    <Column field="tenNhanVien" header="Họ tên" sortable style="min-width: 175px"
      ><template #body="{ data }"
        ><div class="employee-name">{{ data.tenNhanVien || data.maNhanVien }}</div>
        <span v-if="data.coNhieuHopDongHieuLuc" class="overlap-warning" role="status"
          ><i class="pi pi-exclamation-triangle" /> {{ data.soHopDongHieuLuc }} hợp đồng cùng hiệu
          lực</span
        ></template
      ></Column
    >
    <Column field="tenBoPhan" header="Bộ phận" sortable style="min-width: 125px"
      ><template #body="{ data }">{{ data.tenBoPhan || data.maBoPhan || '—' }}</template></Column
    >
    <Column field="tenChucVu" header="Chức vụ" sortable style="min-width: 125px"
      ><template #body="{ data }">{{ data.tenChucVu || data.maChucVu || '—' }}</template></Column
    >
    <Column field="soLuongHopDong" header="Số HĐ" sortable style="width: 90px"
      ><template #body="{ data }"
        ><span class="contract-count">{{ data.soLuongHopDong }}</span></template
      ></Column
    >
    <Column header="Hợp đồng hiện tại" style="min-width: 175px"
      ><template #body="{ data }"
        ><button
          v-if="data.hopDongHienTaiId"
          type="button"
          class="current-contract"
          :disabled="busy"
          @click.stop="emit('view', { id: data.hopDongHienTaiId, maNhanVien: data.maNhanVien })"
        >
          {{ data.soHopDongHienTai }}</button
        ><span v-else class="muted">Chưa có hợp đồng hiệu lực</span
        ><small v-if="data.tenLoaiHopDongHienTai" class="contract-kind">{{
          data.tenLoaiHopDongHienTai
        }}</small></template
      ></Column
    >
    <Column field="ngayBatDau" header="Bắt đầu" sortable style="min-width: 115px"
      ><template #body="{ data }">{{ contractDate(data.ngayBatDau || null) }}</template></Column
    >
    <Column field="ngayKetThuc" header="Kết thúc" sortable style="min-width: 125px"
      ><template #body="{ data }">{{
        data.hopDongHienTaiId
          ? data.ngayKetThuc
            ? contractDate(data.ngayKetThuc)
            : 'Không thời hạn'
          : '—'
      }}</template></Column
    >
    <Column header="Trạng thái" style="min-width: 135px"
      ><template #body="{ data }"
        ><AppStatusBadge
          v-if="data.coNhieuHopDongHieuLuc"
          label="Cần kiểm tra"
          severity="warning" /><ContractStatusBadge
          v-else
          :status="data.trangThaiHopDong" /></template
    ></Column>
    <Column header="Thao tác" style="min-width: 110px"
      ><template #body="{ data }"
        ><AppButton
          :label="selected?.maNhanVien === data.maNhanVien ? 'Đang chọn' : 'Chọn'"
          :icon="selected?.maNhanVien === data.maNhanVien ? 'pi pi-check' : 'pi pi-arrow-down'"
          size="small"
          text
          @click.stop="emit('select', data)" /></template
    ></Column>
    <template #empty
      ><AppEmptyState v-if="!loading" @reset="emit('reset')" /><span v-else
        >Đang tải nhân viên...</span
      ></template
    >
  </DataTable>
</template>
<style scoped>
.employee-contract-table {
  font-size: 12px;
}
.employee-contract-table :deep(th) {
  font-size: 11px;
  white-space: nowrap;
  background: var(--p-surface-50);
  padding: 12px;
}
.employee-contract-table :deep(td) {
  font-size: 13px;
  padding: 12px;
  vertical-align: middle;
}
.employee-contract-table :deep(.p-datatable-tbody > tr) {
  cursor: pointer;
}
.employee-contract-table :deep(.p-datatable-row-selected > td) {
  background: var(--p-primary-50) !important;
}
.employee-contract-table :deep(.p-datatable-row-selected > td:first-child) {
  box-shadow: inset 3px 0 var(--p-primary-500);
}
.employee-code,
.current-contract {
  border: 0;
  background: none;
  padding: 0;
  color: var(--p-primary-600);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
}
.employee-code {
  font-family: ui-monospace, monospace;
}
.employee-name {
  font-weight: 600;
  color: var(--p-surface-800);
}
.contract-count {
  display: inline-grid;
  place-items: center;
  min-width: 30px;
  padding: 3px 8px;
  border-radius: 6px;
  background: var(--p-primary-50);
  color: var(--p-primary-700);
  font-weight: 600;
}
.contract-kind {
  display: block;
  font-size: 11px;
  color: var(--p-surface-500);
  margin-top: 4px;
}
.muted {
  color: var(--p-surface-400);
  font-size: 11px;
}
.overlap-warning {
  display: block;
  color: var(--p-orange-700);
  font-size: 11px;
  margin-top: 6px;
}
.overlap-warning i {
  font-size: 10px;
}
.employee-contract-table :deep(.p-paginator) {
  border-top: 1px solid var(--p-surface-100);
}
</style>
