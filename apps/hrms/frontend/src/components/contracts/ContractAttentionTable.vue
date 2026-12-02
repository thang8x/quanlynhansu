<script setup lang="ts">
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import AppStatusBadge from '@/components/common/AppStatusBadge.vue';
import AppButton from '@/components/common/AppButton.vue';
import AppErrorState from '@/components/common/AppErrorState.vue';
import { contractDate } from '@/utils/contract';
import type { ContractDto } from '@/types/contract-api';
defineProps<{
  kind: 'expiring' | 'pending';
  items: ContractDto[];
  total: number;
  page: number;
  pageSize: number;
  loading: boolean;
  error: string;
  busy?: boolean;
}>();
defineEmits<{
  page: [event: { page: number; rows: number }];
  view: [row: ContractDto];
  retry: [];
}>();
</script>
<template>
  <AppErrorState v-if="error" :error="error" @retry="$emit('retry')" />
  <DataTable
    v-else
    :value="items"
    data-key="id"
    :loading="loading"
    lazy
    paginator
    :rows="pageSize"
    :first="(page - 1) * pageSize"
    :total-records="total"
    :rows-per-page-options="[5, 10, 20]"
    scrollable
    scroll-height="330px"
    class="attention-table"
    @page="$emit('page', $event)"
  >
    <Column header="Nhân viên" style="min-width: 155px"
      ><template #body="{ data }"
        ><strong class="person-name">{{ data.tenNhanVien || data.maNhanVien }}</strong
        ><small
          >{{ data.maNhanVien }}<span v-if="data.tenBoPhan"> · {{ data.tenBoPhan }}</span></small
        ></template
      ></Column
    >
    <Column header="Hợp đồng" style="min-width: 155px"
      ><template #body="{ data }"
        ><button type="button" class="contract-link" :disabled="busy" @click="$emit('view', data)">
          {{ data.soHopDongLaoDong }}</button
        ><small>{{ data.tenLoaiHopDong || data.maLoaiHopDong }}</small></template
      ></Column
    >
    <Column
      :header="kind === 'expiring' ? 'Ngày hết hạn' : 'Ngày ký trên hồ sơ'"
      style="min-width: 120px"
      ><template #body="{ data }"
        ><span class="attention-date">{{
          contractDate(kind === 'expiring' ? data.ngayKetThuc || null : data.ngayKyHopDong)
        }}</span
        ><AppStatusBadge
          v-if="kind === 'expiring' && data.soNgayConLai != null"
          class="queue-status"
          :label="
            data.soNgayConLai === 0 ? 'Hết hạn hôm nay' : 'Còn ' + data.soNgayConLai + ' ngày'
          "
          :severity="data.soNgayConLai <= 7 ? 'danger' : 'warning'" />
        <AppStatusBadge
          v-else-if="kind === 'pending'"
          class="queue-status"
          label="Chờ ký"
          severity="warning" /></template
    ></Column>
    <Column header="Xem" style="width: 60px"
      ><template #body="{ data }"
        ><AppButton
          icon="pi pi-arrow-up-right"
          text
          size="small"
          :aria-label="'Xem hợp đồng ' + data.soHopDongLaoDong"
          :disabled="busy"
          @click="$emit('view', data)" /></template
    ></Column>
    <template #empty
      ><div class="attention-empty" role="status">
        <i :class="loading ? 'pi pi-spin pi-spinner' : 'pi pi-check-circle'" aria-hidden="true" />
        <p>
          {{
            loading
              ? 'Đang tải hợp đồng...'
              : kind === 'expiring'
                ? 'Không có hợp đồng sắp hết hạn trong 30 ngày tới.'
                : 'Không có hợp đồng đang chờ ký.'
          }}
        </p>
      </div></template
    >
  </DataTable>
</template>
<style scoped>
.attention-table :deep(td) {
  font-size: 12px;
  vertical-align: middle;
}
.attention-table :deep(th) {
  white-space: nowrap;
}
.person-name {
  font-weight: 500;
  color: var(--p-surface-800);
  font-size: 12px;
}
.attention-table small {
  display: block;
  font-size: 10px;
  color: var(--p-surface-400);
  line-height: 1.6;
  margin-top: 5px;
  white-space: normal;
  max-width: 240px;
}
.contract-link {
  border: 0;
  background: transparent;
  color: var(--p-primary-600);
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
  padding: 0;
  white-space: nowrap;
}
.contract-link:hover {
  text-decoration: underline;
}
.attention-date {
  display: block;
  font-variant-numeric: tabular-nums;
}
.queue-status {
  margin-top: 5px;
}
.attention-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-height: 170px;
  color: var(--p-surface-400);
}
.attention-empty i {
  font-size: 24px;
  color: var(--p-green-500);
}
.attention-empty p {
  font-size: 12px;
  white-space: normal;
  margin: 0;
  text-align: center;
}
.attention-table :deep(.p-paginator) {
  border-top: 1px solid var(--p-surface-100);
  font-size: 11px;
  padding-block: 9px;
}
</style>
