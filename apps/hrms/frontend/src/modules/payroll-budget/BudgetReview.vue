<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import AppButton from '@/components/common/AppButton.vue';
import AppStatusBadge from '@/components/common/AppStatusBadge.vue';
import { usePermission } from '@/composables/usePermission';
import { useConfirm } from '@/composables/useConfirm';
import BudgetLayout from './BudgetLayout.vue';
import BudgetMetrics from './BudgetMetrics.vue';
import {
  canTransition,
  roleLabels,
  statusLabels,
  type BudgetAction,
  type BudgetRole,
} from './budget';
import { useBudgetPage } from './useBudgetPage';
const { document, version, store } = useBudgetPage();
const router = useRouter(),
  permission = usePermission(),
  confirm = useConfirm();
const role = ref<BudgetRole>('HR'),
  reason = ref(''),
  error = ref(''),
  notice = ref('');
const actions: { key: BudgetAction; label: string; severity?: string }[] = [
  { key: 'submit', label: 'Trình kế toán' },
  { key: 'review', label: 'Kế toán xác nhận thẩm định' },
  { key: 'approve', label: 'Owner phê duyệt' },
  { key: 'return', label: 'Yêu cầu chỉnh sửa', severity: 'secondary' },
  { key: 'reject', label: 'Từ chối', severity: 'danger' },
  { key: 'cancel', label: 'Hủy bản nháp', severity: 'secondary' },
];
const critical = computed(() => version.value?.issues.filter((issue) => issue.critical) || []);
function allowed(action: BudgetAction) {
  if (!document.value || !version.value) return false;
  const permitted = ['submit', 'cancel'].includes(action)
    ? permission.can('payroll', 'edit')
    : permission.can('payroll', 'approve');
  return permitted && canTransition(document.value, version.value, action, role.value);
}
function transition(action: BudgetAction) {
  error.value = '';
  notice.value = '';
  if (!allowed(action) || !document.value || !version.value) return;
  if (['return', 'reject', 'cancel'].includes(action) && !reason.value.trim()) {
    error.value = 'Vui lòng nhập lý do trước khi thực hiện.';
    return;
  }
  const id = document.value.id,
    number = version.value.number,
    selectedRole = role.value;
  confirm(
    () => {
      if (!allowed(action)) return;
      try {
        store.transition(id, number, action, selectedRole, reason.value);
        notice.value = 'Đã cập nhật trạng thái prototype. Không thay đổi dữ liệu hệ thống thật.';
        reason.value = '';
      } catch (e) {
        error.value = e instanceof Error ? e.message : 'Không thể cập nhật trạng thái.';
      }
    },
    {
      message:
        'Xác nhận ' +
        actions.find((item) => item.key === action)?.label.toLowerCase() +
        ' cho phiên bản ' +
        number +
        ' trong prototype?',
    },
  );
}
</script>
<template>
  <BudgetLayout title="Rà soát, thẩm định và phê duyệt" screen="PB05 · Phê duyệt">
    <template #actions
      ><AppButton
        v-if="document"
        label="Về chi tiết"
        icon="pi pi-arrow-left"
        severity="secondary"
        outlined
        @click="
          router.push({
            name: 'budget-detail',
            params: { id: document.id },
            query: { version: String(version?.number) },
          })
        "
    /></template>
    <div v-if="!document || !version" class="pb-empty">
      Không tìm thấy hồ sơ hoặc phiên bản cần rà soát.
    </div>
    <template v-else>
      <div class="pb-flow" aria-label="Quy trình phê duyệt">
        <span :class="{ active: ['DRAFT', 'RETURNED'].includes(version.status) }"
          >01 · HR lập bản nháp</span
        ><span :class="{ active: version.status === 'SUBMITTED' }">02 · HR trình dự toán</span
        ><span :class="{ active: version.status === 'REVIEWED' }">03 · Kế toán thẩm định</span
        ><span :class="{ active: version.status === 'APPROVED' }">04 · Owner phê duyệt</span>
      </div>
      <BudgetMetrics :version="version" />
      <div v-if="notice" class="pb-success" role="status">{{ notice }}</div>
      <div v-if="error" class="pb-error" role="alert">{{ error }}</div>
      <div class="pb-grid">
        <section class="pb-panel">
          <div class="pb-panel-header">
            <div>
              <h2>Kiểm tra hồ sơ {{ document.id }}</h2>
              <p>Phiên bản {{ version.number }} · {{ critical.length }} lỗi chặn trình</p>
            </div>
            <AppStatusBadge :label="statusLabels[version.status]" severity="info" />
          </div>
          <p v-if="!version.calculated" class="pb-note pb-warning">
            Bản nháp chưa được tính. Cần tính dự toán trước khi trình.
          </p>
          <p v-else-if="!version.issues.length" class="pb-success">
            Dữ liệu mẫu đã qua các kiểm tra bắt buộc.
          </p>
          <div
            v-for="(issue, index) in version.issues"
            :key="index"
            :class="issue.critical ? 'pb-error' : 'pb-note pb-warning'"
          >
            <strong
              >{{ issue.employee }} · {{ issue.critical ? 'Lỗi chặn trình' : 'Cảnh báo' }}</strong
            ><br />{{ issue.message }}
          </div>
          <p class="pb-muted">
            Kiểm tra lương hợp đồng, mức đóng BHXH, hiệu lực hợp đồng, phụ cấp đã duyệt, bộ
            phận/chức vụ và dữ liệu nhân viên.
          </p>
          <AppButton
            v-if="['DRAFT', 'RETURNED'].includes(version.status)"
            label="Về thiết lập dữ liệu mẫu"
            text
            icon="pi pi-arrow-left"
            @click="router.push({ name: 'budget-create' })"
          />
        </section>
        <section class="pb-panel">
          <h2>Thao tác phê duyệt</h2>
          <label class="pb-field" style="margin: 18px 0"
            >Vai trò mô phỏng<select v-model="role">
              <option v-for="(label, key) in roleLabels" :key="key" :value="key">
                {{ label }}
              </option>
            </select></label
          >
          <p class="pb-caption">
            Chỉ mô phỏng luồng trong prototype. Quyền xem/sửa/duyệt của tài khoản hiện tại vẫn được
            kiểm tra.
          </p>
          <label class="pb-field"
            >Nhận xét / lý do<textarea
              v-model="reason"
              placeholder="Bắt buộc khi trả lại, từ chối hoặc hủy"
              :disabled="['APPROVED', 'REJECTED', 'CANCELLED'].includes(version.status)"
            />
          </label>
          <div class="pb-toolbar" style="margin-top: 18px">
            <AppButton
              v-for="action in actions"
              :key="action.key"
              :label="action.label"
              :severity="action.severity"
              :outlined="!!action.severity"
              :disabled="!allowed(action.key)"
              @click="transition(action.key)"
            />
          </div>
          <p v-if="version.status === 'APPROVED'" class="pb-note" style="margin-top: 18px">
            Bản đã duyệt chỉ đọc. Không thể duyệt lại hoặc sửa đè snapshot.
          </p>
        </section>
      </div>
      <section class="pb-panel">
        <h2>Lịch sử xử lý</h2>
        <ul class="pb-history">
          <li v-for="(event, index) in version.history" :key="index">
            <small
              >{{ new Date(event.at).toLocaleString('vi-VN', { timeZone: 'Asia/Bangkok' }) }} ·
              {{ event.actor }}</small
            >{{ event.message }}
          </li>
        </ul>
      </section>
    </template>
  </BudgetLayout>
</template>
