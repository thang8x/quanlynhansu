<script setup lang="ts">
import { onBeforeUnmount } from 'vue';
import AppButton from '@/components/common/AppButton.vue';
import AppKpiCard from '@/components/common/AppKpiCard.vue';
import AppErrorState from '@/components/common/AppErrorState.vue';
import ContractDistributionChart from './ContractDistributionChart.vue';
import ContractAttentionTable from './ContractAttentionTable.vue';
import { useContractDashboard } from '@/composables/useContractDashboard';
import { contractDate } from '@/utils/contract';
import type { ContractDashboardFilter, ContractDto } from '@/types/contract-api';
defineProps<{ busy?: boolean }>();
const emit = defineEmits<{ view: [row: ContractDto]; browse: [filter: ContractDashboardFilter] }>();
const dashboard = useContractDashboard();
const {
  statistics,
  statisticsLoading,
  statisticsError,
  loading,
  queues,
  loadStatistics,
  loadQueue,
  changePage,
  refresh,
} = dashboard;
onBeforeUnmount(dashboard.dispose);
defineExpose({ refresh });
void refresh();
</script>
<template>
  <section class="contract-dashboard" aria-label="Dashboard hợp đồng lao động">
    <header class="dashboard-heading">
      <div>
        <h2>Tổng quan hợp đồng</h2>
        <p>Theo dõi cơ cấu hợp đồng và những hồ sơ cần xử lý.</p>
      </div>
      <div>
        <span v-if="statistics">Cập nhật theo ngày {{ contractDate(statistics.ngayThongKe) }}</span
        ><AppButton
          label="Tải lại"
          icon="pi pi-refresh"
          severity="secondary"
          outlined
          size="small"
          :disabled="loading || busy"
          @click="refresh"
        />
      </div>
    </header>
    <section class="dashboard-kpis" :aria-busy="statisticsLoading" aria-label="Thống kê hợp đồng">
      <AppKpiCard
        label="Nhân viên có hợp đồng"
        :value="statisticsLoading ? '…' : (statistics?.tongNhanVien ?? '—')"
        note="Mỗi nhân viên được tính một lần"
        icon="pi-users"
        tone="blue"
      />
      <AppKpiCard
        label="Tổng số hợp đồng"
        :value="statisticsLoading ? '…' : (statistics?.tongHopDong ?? '—')"
        note="Bao gồm toàn bộ lịch sử"
        icon="pi-file"
        tone="blue"
      />
      <AppKpiCard
        label="Hợp đồng đang hiệu lực"
        :value="statisticsLoading ? '…' : (statistics?.dangHieuLuc ?? '—')"
        note="Đang hiệu lực trong ngày hôm nay"
        icon="pi-check-circle"
        tone="green"
      />
      <AppKpiCard
        label="Hợp đồng sắp hết hạn"
        :value="statisticsLoading ? '…' : (statistics?.sapHetHan ?? '—')"
        note="Đang hiệu lực · hết hạn trong 30 ngày"
        icon="pi-clock"
        tone="amber"
      />
    </section>
    <AppErrorState v-if="statisticsError" :error="statisticsError" @retry="loadStatistics" />
    <div v-if="statistics?.nhanVienNhieuHopDongHieuLuc" class="overlap-alert" role="alert">
      <i class="pi pi-exclamation-triangle" aria-hidden="true" />
      <div>
        <strong>Cần kiểm tra hợp đồng cùng hiệu lực</strong>
        <p>
          Có {{ statistics.nhanVienNhieuHopDongHieuLuc }} nhân viên đang có nhiều hơn một hợp đồng
          hiệu lực.
        </p>
      </div>
      <AppButton
        label="Xem danh sách"
        text
        size="small"
        :disabled="busy"
        @click="emit('browse', {})"
      />
    </div>
    <div class="dashboard-charts">
      <section class="dashboard-card">
        <header>
          <div>
            <h3>Cơ cấu theo loại hợp đồng</h3>
            <p>Phân bổ toàn bộ hợp đồng theo loại.</p>
          </div>
          <span class="chart-icon"><i class="pi pi-chart-pie" aria-hidden="true" /></span>
        </header>
        <div v-if="statisticsLoading" class="chart-loading" role="status">
          <span />
          <p>Đang tải biểu đồ...</p>
        </div>
        <ContractDistributionChart
          v-else-if="statistics"
          :items="statistics.theoLoaiHopDong"
          variant="donut"
          label="Thống kê theo loại hợp đồng"
          @select="emit('browse', { maLoaiHopDong: $event })"
        />
        <p v-else class="chart-unavailable">Chưa tải được số liệu biểu đồ.</p>
        <footer>Chọn loại hợp đồng để xem danh sách chi tiết.</footer>
      </section>
      <section class="dashboard-card">
        <header>
          <div>
            <h3>Hợp đồng theo bộ phận</h3>
            <p>Thống kê theo bộ phận ghi trên hợp đồng.</p>
          </div>
          <span class="chart-icon"><i class="pi pi-chart-bar" aria-hidden="true" /></span>
        </header>
        <div v-if="statisticsLoading" class="chart-loading" role="status">
          <span />
          <p>Đang tải biểu đồ...</p>
        </div>
        <ContractDistributionChart
          v-else-if="statistics"
          :items="statistics.theoBoPhan"
          variant="bars"
          label="Thống kê hợp đồng theo bộ phận"
          @select="emit('browse', { maBoPhan: $event })"
        />
        <p v-else class="chart-unavailable">Chưa tải được số liệu biểu đồ.</p>
        <footer>Chọn bộ phận để xem danh sách chi tiết.</footer>
      </section>
    </div>
    <div class="dashboard-queues">
      <section class="dashboard-card queue-card">
        <header>
          <div>
            <h3>
              <i class="pi pi-clock queue-icon orange" aria-hidden="true" />Hợp đồng sắp hết hạn
              <span class="queue-count orange">{{
                queues.expiring.loading ? '…' : queues.expiring.error ? '—' : queues.expiring.total
              }}</span>
            </h3>
            <p>Trong 30 ngày tới · ưu tiên ngày hết hạn gần nhất.</p>
          </div>
          <AppButton
            label="Xem tất cả"
            text
            size="small"
            :disabled="busy"
            @click="emit('browse', { chiSapHetHan: true })"
          />
        </header>
        <ContractAttentionTable
          kind="expiring"
          :items="queues.expiring.items"
          :total="queues.expiring.total"
          :page="queues.expiring.page"
          :page-size="queues.expiring.pageSize"
          :loading="queues.expiring.loading"
          :error="queues.expiring.error"
          :busy="busy"
          @page="changePage('expiring', $event)"
          @view="emit('view', $event)"
          @retry="loadQueue('expiring')"
        />
      </section>
      <section class="dashboard-card queue-card">
        <header>
          <div>
            <h3>
              <i class="pi pi-pencil queue-icon blue" aria-hidden="true" />Hợp đồng chờ ký
              <span class="queue-count blue">{{
                queues.pending.loading ? '…' : queues.pending.error ? '—' : queues.pending.total
              }}</span>
            </h3>
            <p>Ưu tiên hồ sơ có ngày ký trên hợp đồng sớm nhất.</p>
          </div>
          <AppButton
            label="Xem tất cả"
            text
            size="small"
            :disabled="busy"
            @click="emit('browse', { trangThaiHopDong: 'PENDING' })"
          />
        </header>
        <ContractAttentionTable
          kind="pending"
          :items="queues.pending.items"
          :total="queues.pending.total"
          :page="queues.pending.page"
          :page-size="queues.pending.pageSize"
          :loading="queues.pending.loading"
          :error="queues.pending.error"
          :busy="busy"
          @page="changePage('pending', $event)"
          @view="emit('view', $event)"
          @retry="loadQueue('pending')"
        />
      </section>
    </div>
  </section>
</template>
<style scoped>
.contract-dashboard {
  display: grid;
  gap: 18px;
}
.dashboard-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
.dashboard-heading h2 {
  font-size: 16px;
  margin: 0;
}
.dashboard-heading p {
  font-size: 12px;
  color: var(--p-surface-500);
  margin: 6px 0 0;
}
.dashboard-heading > div:last-child {
  display: flex;
  align-items: center;
  gap: 14px;
}
.dashboard-heading > div > span {
  font-size: 11px;
  color: var(--p-surface-400);
}
.dashboard-kpis {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}
.dashboard-kpis :deep(.kpi-card) {
  border: 1px solid var(--p-surface-200);
  box-shadow: none;
  border-radius: 10px;
}
.dashboard-charts,
.dashboard-queues {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}
.dashboard-card {
  background: var(--p-surface-0);
  border: 1px solid var(--p-surface-200);
  border-radius: 11px;
  min-width: 0;
  padding: 19px 20px 0;
  overflow: hidden;
}
.dashboard-card > header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}
.dashboard-card h3 {
  font-size: 14px;
  font-weight: 600;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  line-height: 1.5;
}
.dashboard-card header p {
  font-size: 11px;
  color: var(--p-surface-400);
  margin: 6px 0 0;
  line-height: 1.6;
}
.chart-icon {
  color: var(--p-primary-600);
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  background: var(--p-primary-50);
  border-radius: 8px;
  flex-shrink: 0;
}
.dashboard-card > footer {
  font-size: 10px;
  color: var(--p-surface-400);
  border-top: 1px solid var(--p-surface-100);
  padding: 11px 0;
  margin-top: 10px;
}
.queue-card {
  padding-inline: 0;
}
.queue-card > header {
  padding-inline: 18px;
  align-items: center;
}
.queue-card header :deep(.p-button) {
  flex-shrink: 0;
}
.queue-count {
  padding: 2px 7px;
  border-radius: 5px;
  font-size: 11px;
  font-weight: 600;
}
.orange {
  color: var(--p-orange-700);
}
.blue {
  color: var(--p-primary-600);
}
.queue-count.orange {
  background: var(--p-orange-50);
}
.queue-count.blue {
  background: var(--p-primary-50);
}
.queue-icon {
  font-size: 13px;
}
.overlap-alert {
  display: flex;
  align-items: center;
  gap: 12px;
  border: 1px solid var(--p-orange-200);
  background: var(--p-orange-50);
  padding: 13px 16px;
  border-radius: 9px;
  color: var(--p-orange-800);
}
.overlap-alert > div {
  flex: 1;
}
.overlap-alert strong {
  font-size: 12px;
}
.overlap-alert p {
  font-size: 11px;
  margin: 5px 0 0;
}
.chart-loading,
.chart-unavailable {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-height: 260px;
  color: var(--p-surface-400);
  font-size: 12px;
  gap: 16px;
}
.chart-loading span {
  width: 110px;
  height: 110px;
  border: 17px solid var(--p-surface-100);
  border-radius: 50%;
}
.chart-loading p {
  margin: 0;
}
@media (max-width: 1050px) {
  .dashboard-charts,
  .dashboard-queues {
    grid-template-columns: 1fr;
  }
  .dashboard-heading > div > span {
    display: none;
  }
}
@media (max-width: 700px) {
  .dashboard-kpis {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .dashboard-heading {
    align-items: flex-start;
  }
  .dashboard-card {
    padding-inline: 14px;
  }
  .queue-card {
    padding-inline: 0;
  }
  .overlap-alert {
    align-items: flex-start;
    flex-wrap: wrap;
  }
}
@media (max-width: 420px) {
  .dashboard-kpis {
    grid-template-columns: 1fr;
  }
}
</style>
