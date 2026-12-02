<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { RouterLink } from 'vue-router';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import AppButton from '@/components/common/AppButton.vue';
import AppStatusBadge from '@/components/common/AppStatusBadge.vue';
import { usePermission } from '@/composables/usePermission';
import ServiceChargeSetupDialog from './ServiceChargeSetupDialog.vue';
import { useServiceChargeWorkspace } from './useServiceChargeWorkspace';
import type { ServiceChargeConfig } from '@/services/modules/service-charge.service';

const props = withDefaults(
  defineProps<{
    period?: string;
    payrollId?: string | number;
    editable?: boolean;
    embedded?: boolean;
  }>(),
  { period: undefined, payrollId: undefined, editable: true, embedded: false },
);
const emit = defineEmits<{ 'master-loaded': [value: ServiceChargeConfig | null] }>();

const permission = usePermission();
const canEdit = computed(() => props.editable && permission.can('service-charge', 'edit'));
const {
  period,
  master,
  list,
  loading,
  listLoading,
  allocating,
  loadError,
  listError,
  notice,
  success,
  load,
  loadStaff,
  allocate,
} = useServiceChargeWorkspace(props.period ? () => props.period! : undefined);
const setupVisible = ref(false);
const monthLabel = computed(() => period.value.split('-').reverse().join('/'));
watch(master, (value) => emit('master-loaded', value));
const statusLabel = computed(() =>
  master.value
    ? { TEMPORATE: 'Tạm tính', FIXING: 'Đang điều chỉnh', COMPLETE: 'Hoàn tất' }[
        master.value.trangThai
      ]
    : 'Chưa thiết lập',
);
// Giữ phần lẻ 0,01 của kết quả procedure, tránh làm tròn số tiền trên màn hình.
const money = (value: number | null | undefined) =>
  value == null
    ? 'Chưa thiết lập'
    : new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
        maximumFractionDigits: 2,
      }).format(value);
const date = (value: string) => value?.slice(0, 10).split('-').reverse().join('/') || '—';
function pageChanged(event: { page: number; rows: number }) {
  void loadStaff(event.page + 1, event.rows);
}
onMounted(load);
</script>

<template>
  <section
    class="svc-workspace"
    :class="{ 'svc-workspace--embedded': embedded }"
  >
    <header
      v-if="!embedded"
      class="svc-workspace-heading"
    >
      <div>
        <p class="eyebrow">
          TÀI CHÍNH NHÂN SỰ / SERVICE CHARGE
        </p>
        <h1>Phân bổ phí phục vụ</h1>
        <p>Quản lý quỹ và kết quả phân bổ cho nhân viên trong kỳ.</p>
      </div>
      <span class="svc-month"><i
        class="pi pi-calendar"
        aria-hidden="true"
      /> Kỳ {{ monthLabel }}</span>
    </header>
    <div
      v-if="loadError"
      class="svc-banner error"
      role="alert"
    >
      <span>{{ loadError }}</span><AppButton
        label="Thử lại"
        severity="secondary"
        outlined
        @click="load"
      />
    </div>
    <div
      v-else-if="loading && !master"
      class="svc-loading"
      role="status"
    >
      <i
        class="pi pi-spin pi-spinner"
        aria-hidden="true"
      /> Đang tải kỳ Service Charge…
    </div>
    <div
      v-else-if="!master"
      class="svc-banner warning"
      role="status"
    >
      <i
        class="pi pi-exclamation-triangle"
        aria-hidden="true"
      />
      <div>
        <strong>Bạn chưa thiết lập kỳ Service Charge Master tháng {{ monthLabel }}.</strong>
        <p>Hãy thiết lập quỹ phí phục vụ trước khi chạy phân bổ cho nhân viên.</p>
      </div>
      <AppButton
        v-if="canEdit && payrollId"
        type="button"
        label="Thiết lập phí phục vụ trong kỳ"
        icon="pi pi-sliders-h"
        @click="setupVisible = true"
      />
      <RouterLink
        v-else-if="canEdit"
        :to="{ path: '/payroll/workspace', query: { period } }"
      >
        Thiết lập kỳ lương <i
          class="pi pi-arrow-right"
          aria-hidden="true"
        />
      </RouterLink>
    </div>
    <template v-if="master">
      <div class="svc-period-card">
        <div>
          <span>KỲ SERVICE CHARGE</span>
          <h2>{{ monthLabel }}</h2>
          <AppStatusBadge
            :label="statusLabel"
            :severity="master.trangThai === 'COMPLETE' ? 'success' : 'info'"
          />
        </div>
        <div>
          <span>Quỹ kỳ trước</span><strong>{{ money(master.quyScThangTruoc) }}</strong><small>Thông tin tham khảo</small>
        </div>
        <div>
          <span>Quỹ phân bổ trong kỳ</span><strong>{{ money(master.quyScThang) }}</strong><small>Quỹ dùng để tính phí phục vụ</small>
        </div>
        <div>
          <span>Nhân viên đã phân bổ</span><strong>{{ list ? list.totalCount : '—' }}</strong><small>{{ list ? money(list.tongTienSC) : 'Đang tải kết quả' }}</small>
        </div>
      </div>
      <div class="svc-toolbar">
        <div>
          <h2>Danh sách phí phục vụ nhân viên</h2>
          <p>Kết quả đã ghi nhận của kỳ {{ monthLabel }}.</p>
        </div>
        <div class="svc-toolbar-actions">
          <AppButton
            label="Tải lại"
            icon="pi pi-refresh"
            severity="secondary"
            outlined
            :disabled="loading || allocating || listLoading"
            @click="load"
          />
          <AppButton
            v-if="canEdit"
            label="Thiết lập phí phục vụ trong kỳ"
            icon="pi pi-sliders-h"
            severity="secondary"
            outlined
            :disabled="loading || allocating"
            @click="setupVisible = true"
          />
          <AppButton
            v-if="canEdit"
            label="Phân bổ phí phục vụ"
            icon="pi pi-calculator"
            :loading="allocating"
            :disabled="loading || allocating || listLoading"
            @click="allocate"
          />
        </div>
      </div>
      <div
        v-if="notice"
        class="svc-banner"
        :class="success ? 'success' : 'error'"
        role="status"
      >
        <i
          :class="success ? 'pi pi-check-circle' : 'pi pi-exclamation-circle'"
          aria-hidden="true"
        /><span>{{ notice }}</span>
      </div>
      <div
        v-if="listError"
        class="svc-banner error"
        role="alert"
      >
        <span>{{ listError }}</span><AppButton
          label="Tải lại danh sách"
          severity="secondary"
          outlined
          :disabled="listLoading"
          @click="loadStaff(list?.page ?? 1)"
        />
      </div>
      <DataTable
        v-else
        :value="list?.items ?? []"
        :loading="listLoading || allocating"
        data-key="id"
        class="svc-staff-table"
        lazy
        paginator
        scrollable
        :rows="list?.pageSize ?? 20"
        :total-records="list?.totalCount ?? 0"
        :first="((list?.page ?? 1) - 1) * (list?.pageSize ?? 20)"
        :rows-per-page-options="[10, 20, 50, 100]"
        paginator-template="PrevPageLink CurrentPageReport NextPageLink RowsPerPageDropdown"
        current-page-report-template="{first}–{last} / {totalRecords} nhân viên"
        @page="pageChanged"
      >
        <Column
          field="maNhanVien"
          header="Mã nhân viên"
          style="min-width: 120px"
        />
        <Column
          header="Họ và tên"
          style="min-width: 220px"
        >
          <template #body="{ data }">
            <strong>{{ [data.ho, data.tenDem, data.ten].filter(Boolean).join(' ') }}</strong>
          </template>
        </Column>
        <Column
          field="gender"
          header="Giới tính"
          style="min-width: 95px"
        />
        <Column
          header="Ngày sinh"
          style="min-width: 120px"
        >
          <template #body="{ data }">
            {{ date(data.ngaySinh) }}
          </template>
        </Column>
        <Column
          header="Bộ phận"
          style="min-width: 160px"
        >
          <template #body="{ data }">
            {{ data.tenBoPhan }}<small class="svc-cell-code">{{ data.maBoPhan }}</small>
          </template>
        </Column>
        <Column
          header="Chức vụ"
          style="min-width: 150px"
        >
          <template #body="{ data }">
            {{ data.tenChucVu }}<small class="svc-cell-code">{{ data.maChucVu }}</small>
          </template>
        </Column>
        <Column
          field="heSoSC"
          header="Hệ số SC"
          style="min-width: 100px"
        >
          <template #body="{ data }">
            {{ new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 }).format(data.heSoSC) }}
          </template>
        </Column>
        <Column
          header="Phí phục vụ"
          style="min-width: 165px; text-align: right"
        >
          <template #body="{ data }">
            <strong class="svc-money">{{ money(data.soTienSC) }}</strong>
          </template>
        </Column>
        <template #empty>
          <div class="svc-empty">
            <i
              class="pi pi-users"
              aria-hidden="true"
            />
            <h3>Chưa có kết quả phân bổ</h3>
            <p>Bấm “Phân bổ phí phục vụ” để tính và ghi nhận kết quả của kỳ này.</p>
          </div>
        </template>
      </DataTable>
    </template>
    <ServiceChargeSetupDialog
      v-if="(master || payrollId) && setupVisible"
      v-model:visible="setupVisible"
      :payroll-id="master?.kyLuong ?? payrollId!"
      :period="period"
      :editable="canEdit"
      @saved="load"
    />
  </section>
</template>

<style scoped>
.svc-workspace {
  /* Cột bảng chỉ cuộn trong component, không đẩy rộng cột grid của màn hình kỳ lương. */
  container: service-charge / inline-size;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  min-width: 0;
  width: 100%;
  max-width: 100%;
  gap: 20px;
}
.svc-workspace > * {
  min-width: 0;
  max-width: 100%;
}
.svc-workspace-heading,
.svc-toolbar,
.svc-toolbar-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}
.svc-workspace-heading h1 {
  margin: 8px 0;
  font-size: 28px;
  letter-spacing: -0.025em;
}
.svc-workspace-heading p,
.svc-toolbar p {
  margin: 5px 0 0;
  color: #657970;
  font-size: 14px;
}
.svc-month {
  display: inline-flex;
  gap: 9px;
  align-items: center;
  padding: 12px 16px;
  border: 1px solid #d9e5df;
  border-radius: 10px;
  background: #fff;
  color: #315c49;
  font-weight: 600;
}
.svc-period-card {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  background: linear-gradient(120deg, #edf7f1, #fcfdfc);
  border: 1px solid #d5e6dc;
  border-radius: 16px;
  padding: 24px;
  gap: 24px;
}
.svc-period-card > div {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
  min-width: 0;
}
.svc-period-card span {
  font-size: 12px;
  color: #577365;
}
.svc-period-card h2 {
  margin: 0;
  font-size: 25px;
  color: #275e45;
}
.svc-period-card strong {
  font-size: 22px;
  font-variant-numeric: tabular-nums;
  color: #24523e;
  line-height: 1.35;
  font-size: clamp(18px, 2.5cqi, 22px);
}
.svc-period-card small {
  color: #6f8378;
  font-size: 12px;
}
.svc-toolbar h2 {
  margin: 0;
  font-size: 18px;
}
.svc-toolbar > div:first-child {
  flex: 1 1 260px;
  min-width: 0;
}
.svc-toolbar-actions {
  justify-content: flex-end;
  gap: 8px;
  min-width: 0;
  max-width: 100%;
}
.svc-toolbar-actions :deep(.p-button),
.svc-banner :deep(.p-button) {
  max-width: 100%;
  min-width: 0;
  white-space: normal;
}
.svc-toolbar-actions :deep(.p-button-label) {
  white-space: normal;
  line-height: 1.4;
}
.svc-workspace--embedded .svc-period-card {
  padding: 18px;
  gap: 18px;
}
.svc-staff-table {
  min-width: 0;
  max-width: 100%;
  border: 1px solid #dce6e2;
  border-radius: 12px;
  overflow: hidden;
}
.svc-staff-table :deep(.p-datatable-table-container) {
  max-width: 100%;
  overflow-x: auto;
  overscroll-behavior-x: contain;
}
.svc-staff-table :deep(.p-datatable-table) {
  min-width: 1130px;
}
.svc-staff-table :deep(.p-paginator) {
  flex-wrap: wrap;
  gap: 6px;
  max-width: 100%;
}
.svc-banner {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 18px;
  border-radius: 12px;
  line-height: 1.6;
  flex-wrap: wrap;
}
.svc-banner > span,
.svc-banner > div {
  flex: 1 1 240px;
  min-width: 0;
  overflow-wrap: anywhere;
}
.svc-banner > i {
  flex: none;
}
.svc-banner p {
  margin: 4px 0 0;
  font-size: 13px;
}
.svc-banner a {
  margin-left: auto;
  color: inherit;
  font-weight: 650;
  white-space: normal;
}
.svc-banner.warning {
  background: #fff8e9;
  color: #8a5b13;
  border: 1px solid #f3deb0;
}
.svc-banner.error {
  background: #fff0ee;
  color: #9e4033;
  border: 1px solid #f4d4cd;
}
.svc-banner.success {
  background: #eef8f2;
  color: #246045;
  border: 1px solid #cce6d6;
}
.svc-loading,
.svc-empty {
  padding: 48px 20px;
  text-align: center;
  color: #73847a;
}
.svc-empty > i {
  font-size: 32px;
  color: #8bab97;
}
.svc-empty h3 {
  color: #3f5e4b;
  font-size: 16px;
}
.svc-empty p {
  font-size: 13px;
}
.svc-cell-code {
  display: block;
  color: #829087;
  margin-top: 4px;
  font-size: 11px;
}
.svc-money {
  color: #216647;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
/* Dựa vào chiều rộng khung nội dung, áp dụng cả khi nhúng cạnh menu thiết lập. */
@container service-charge (max-width: 960px) {
  .svc-period-card {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .svc-toolbar {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
  }
  .svc-toolbar-actions {
    justify-content: flex-start;
  }
}
@container service-charge (max-width: 520px) {
  .svc-period-card {
    grid-template-columns: minmax(0, 1fr);
    padding: 16px;
    gap: 16px;
  }
  .svc-period-card > div + div {
    border-top: 1px solid #dce9e1;
    padding-top: 14px;
  }
  .svc-banner {
    flex-wrap: wrap;
  }
  .svc-banner a {
    margin-left: 0;
  }
  .svc-toolbar-actions {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    width: 100%;
  }
  .svc-toolbar-actions :deep(.p-button) {
    width: 100%;
    justify-content: center;
  }
  .svc-banner :deep(.p-button) {
    flex: 1 1 100%;
  }
}
</style>
