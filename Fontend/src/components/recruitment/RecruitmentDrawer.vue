<script setup lang="ts">
import { useContractPermission } from '@/composables/useContractPermission';
const hasPermission = useContractPermission();
import AppButton from '@/components/common/AppButton.vue';
import RecruitmentTimeline from './RecruitmentTimeline.vue';
import { usePermission } from '@/composables/usePermission';
const permission = usePermission();
import RecruitmentOfferLetter from './RecruitmentOfferLetter.vue';
import AppDrawer from '@/components/common/AppDrawer.vue';
import AppStatusBadge from '@/components/common/AppStatusBadge.vue';
import type { RecruitmentRecord, RecruitmentStatus } from '@/types/recruitment';
import {
  genderLabels,
  recruitmentStatusLabels,
  recruitmentStatusSeverity,
} from '@/utils/recruitment';

defineProps<{ visible: boolean; record?: RecruitmentRecord; busy?: boolean }>();
const emit = defineEmits<{
  'update:visible': [boolean];
  edit: [];
  probation: [];
  employee: [];
  status: [RecruitmentStatus];
}>();
const STATUS_TRANSITIONS: Record<string, string[]> = {
  '1': ['2', '3', '4'],
  '2': ['4', '5'],
  '3': [],
  '4': [],
  '5': [],
};
const money = (value: number | null) =>
  value == null ? '—' : new Intl.NumberFormat('vi-VN').format(value) + ' VND';
const date = (value: string | null) =>
  value ? new Intl.DateTimeFormat('vi-VN').format(new Date(value + 'T00:00:00')) : '—';
const actions = Object.entries(recruitmentStatusLabels).map(([value, label]) => ({
  value: value as RecruitmentStatus,
  label,
}));
const canChangeStatus = (currentStatus: string, targetStatus: string): boolean => {
  return STATUS_TRANSITIONS[currentStatus]?.includes(targetStatus) ?? false;
};
</script>

<template>
  <AppDrawer
    :visible="visible"
    position="right"
    :style="{ width: '720px', maxWidth: '100vw' }"
    @update:visible="emit('update:visible', $event)"
  >
    <template #header>
      <div v-if="record" class="min-w-0">
        <p class="text-xs font-semibold uppercase tracking-wider text-surface-500">
          Hồ sơ ứng viên
        </p>
        <h2 class="truncate text-xl font-bold text-surface-900">
          {{ record.hoTen }}
        </h2>
      </div>
    </template>

    <div v-if="record" class="drawer-content">
      <div class="drawer-summary">
        <div>
          <p class="font-semibold text-surface-900">
            {{ record.tenChucVuDuKien }}
          </p>
          <p class="mt-1 text-sm text-surface-500">
            {{ record.tenBoPhanDuKien }}
          </p>
        </div>
        <AppStatusBadge
          :label="recruitmentStatusLabels[record.trangThai]"
          :severity="recruitmentStatusSeverity[record.trangThai]"
        />
      </div>

      <RecruitmentTimeline :record="record" />
      <div class="drawer-sections">
        <section class="drawer-section">
          <h3 class="mb-3 text-sm font-bold uppercase tracking-wide text-primary-700">
            Thông tin cá nhân
          </h3>
          <dl class="drawer-grid">
            <div>
              <dt>Ngày sinh</dt>
              <dd>{{ date(record.ngaySinh) }}</dd>
            </div>
            <div>
              <dt>Mã nhân viên</dt>
              <dd>{{ record.maNhanVien || '—' }}</dd>
            </div>
            <div>
              <dt class="text-surface-500">Họ và tên</dt>
              <dd class="mt-1 font-medium">
                {{ record.hoTen }}
              </dd>
            </div>
            <div>
              <dt class="text-surface-500">Giới tính</dt>
              <dd class="mt-1 font-medium">
                {{ genderLabels[record.gioiTinh] || '—' }}
              </dd>
            </div>
            <div>
              <dt class="text-surface-500">Điện thoại</dt>
              <dd class="mt-1 font-medium">
                {{ record.soDienThoai || '—' }}
              </dd>
            </div>
            <div>
              <dt class="text-surface-500">Email</dt>
              <dd class="mt-1 break-all font-medium">
                {{ record.email || '—' }}
              </dd>
            </div>
          </dl>
        </section>

        <section class="drawer-section">
          <h3 class="mb-3 text-sm font-bold uppercase tracking-wide text-primary-700">
            Thông tin tuyển dụng
          </h3>
          <dl class="drawer-grid">
            <div>
              <dt class="text-surface-500">Ngày tiếp nhận</dt>
              <dd class="mt-1 font-medium">
                {{ date(record.ngayTiepNhan) }}
              </dd>
            </div>
            <div>
              <dt class="text-surface-500">Ngày bắt đầu</dt>
              <dd class="mt-1 font-medium">
                {{ date(record.ngayBatDauLamViec) }}
              </dd>
            </div>
            <div>
              <dt class="text-surface-500">Bộ phận dự kiến</dt>
              <dd class="mt-1 font-medium">
                {{ record.tenBoPhanDuKien }}
              </dd>
            </div>
            <div>
              <dt class="text-surface-500">Chức vụ dự kiến</dt>
              <dd class="mt-1 font-medium">
                {{ record.tenChucVuDuKien }}
              </dd>
            </div>
          </dl>
        </section>

        <section class="drawer-section">
          <h3 class="mb-3 text-sm font-bold uppercase tracking-wide text-primary-700">Thu nhập</h3>
          <dl class="drawer-grid income-grid">
            <div class="rounded-lg bg-surface-50 p-3">
              <dt class="text-surface-500">Thu nhập thỏa thuận</dt>
              <dd class="mt-1 font-semibold">
                {{ money(record.tongThuNhapThoaThuan) }}
              </dd>
            </div>
            <div class="rounded-lg bg-surface-50 p-3">
              <dt class="text-surface-500">Lương cơ bản</dt>
              <dd class="mt-1 font-semibold">
                {{ money(record.luongCoBan) }}
              </dd>
            </div>
            <div class="rounded-lg bg-surface-50 p-3">
              <dt class="text-surface-500">Lương thử việc</dt>
              <dd class="mt-1 font-semibold">
                {{ money(record.luongThuViec) }}
              </dd>
            </div>
          </dl>
        </section>
      </div>

      <section class="drawer-section">
        <h3>CCCD và ghi chú</h3>
        <dl class="drawer-grid">
          <div>
            <dt>Số CCCD</dt>
            <dd>{{ record.soCCCD || '—' }}</dd>
          </div>
          <div>
            <dt>Ngày cấp</dt>
            <dd>{{ date(record.ngayCap) }}</dd>
          </div>
          <div>
            <dt>Mã nơi cấp</dt>
            <dd>{{ record.noiCap || '—' }}</dd>
          </div>
          <div>
            <dt>Ngày tiếp nhận hồ sơ</dt>
            <dd>{{ date(record.ngayTiepNhanHoSo) }}</dd>
          </div>
        </dl>
        <p class="record-note" style="white-space: pre-wrap; overflow-wrap: anywhere">
          {{ record.ghiChu || 'Chưa có ghi chú.' }}
        </p>
      </section>
      <div class="drawer-actions">
        <div class="drawer-edit">
          <AppButton
            v-if="record.trangThai === '5' && permission.can('employees', 'create')"
            label="Tạo hồ sơ nhân viên"
            icon="pi pi-user-plus"
            :disabled="busy"
            @click="emit('employee')"
          />
          <RecruitmentOfferLetter
            v-if="['5', '6'].includes(record.trangThai)"
            :record="record"
            :busy="busy"
          />
          <AppButton
            v-if="
              record.trangThai === '5' &&
              hasPermission('HOPDONG_CREATE') &&
              !!record.maNhanVien?.trim()
            "
            label="Tạo hợp đồng thử việc"
            icon="pi pi-file-plus"
            :disabled="busy"
            @click="emit('probation')"
          />
          <AppButton
            :disabled="busy || !['1', '2'].includes(record.trangThai)"
            label="Chỉnh sửa"
            icon="pi pi-pencil"
            severity="secondary"
            @click="emit('edit')"
          />
        </div>
        <div class="drawer-status-actions">
          <AppButton
            v-for="action in actions.filter((item) =>
              canChangeStatus(record?.trangThai || '', item.value),
            )"
            :key="action.value"
            :label="action.label"
            :disabled="busy || !canChangeStatus(record.trangThai, action.value)"
            :severity="
              action.value === '3' || action.value === '4'
                ? 'danger'
                : action.value === '5'
                  ? 'success'
                  : 'primary'
            "
            outlined
            @click="emit('status', action.value)"
          />
        </div>
      </div>
    </div>
  </AppDrawer>
</template>
<style scoped>
.drawer-content {
  display: flex;
  height: 100%;
  min-width: 0;
  flex-direction: column;
  gap: 20px;
  overflow-x: hidden;
}
.drawer-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 16px;
  border-radius: 8px;
  background: #f8f9fa;
}
.drawer-summary p {
  margin: 0;
}
.drawer-sections {
  display: grid;
  gap: 20px;
}
.drawer-section {
  padding-top: 18px;
  border-top: 1px solid var(--line);
}
.drawer-section:first-child {
  padding-top: 0;
  border-top: 0;
}
.drawer-section h3 {
  margin: 0 0 14px;
  color: #0067c0;
  font-size: 11px;
  text-transform: uppercase;
}
.drawer-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px 24px;
  margin: 0;
}
.drawer-grid dt {
  color: #64748b;
  font-size: 11px;
}
.drawer-grid dd {
  margin: 4px 0 0;
  font-size: 13px;
  font-weight: 500;
  overflow-wrap: anywhere;
}
.income-grid {
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}
.income-grid > div {
  padding: 12px;
  border-radius: 6px;
  background: #f8f9fa;
}
.drawer-actions {
  margin-top: auto;
  padding-top: 18px;
  border-top: 1px solid var(--line);
}
.drawer-edit {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: flex-end;
  margin-bottom: 10px;
}
.drawer-status-actions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}
@media (max-width: 600px) {
  .drawer-grid,
  .income-grid,
  .drawer-status-actions {
    grid-template-columns: 1fr;
  }
}
</style>
