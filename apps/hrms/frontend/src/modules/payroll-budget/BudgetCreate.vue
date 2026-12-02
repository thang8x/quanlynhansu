<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import AppButton from '@/components/common/AppButton.vue';
import { usePermission } from '@/composables/usePermission';
import BudgetLayout from './BudgetLayout.vue';
import { defaultAssumption, latestVersion, planningWindow, canWrite } from './budget';
import { useBudgetPage } from './useBudgetPage';
const { store, current, period } = useBudgetPage();
const router = useRouter(),
  permission = usePermission();
const month = ref(period.value);
const existing = computed(() => store.documents.value.find((doc) => doc.period === month.value));
const source = ref<'complete' | 'issues'>(
  existing.value ? latestVersion(existing.value).source : 'complete',
);
const window = computed(() => planningWindow(month.value || current));
const error = ref('');
const writable = computed(
  () =>
    permission.can('payroll', 'edit') &&
    month.value === current &&
    (!existing.value || canWrite(existing.value, latestVersion(existing.value))),
);
const sources = [
  'Hợp đồng lao động có hiệu lực',
  'Phụ cấp hợp đồng và điều chỉnh cá nhân đã duyệt',
  'Chính sách phụ cấp theo bộ phận và chức vụ',
  'Lịch sử mức đóng BHXH đã duyệt',
  'Tỷ lệ BHXH doanh nghiệp và chính sách áp dụng',
  'Giả định chi phí biến động đã phê duyệt',
];
function save(calculate: boolean) {
  if (!writable.value) return;
  error.value = '';
  try {
    const doc = store.save(month.value, source.value, calculate);
    router.push({
      name: 'budget-detail',
      params: { id: doc.id },
      query: { version: String(latestVersion(doc).number) },
    });
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Không thể lưu dự toán mẫu.';
  }
}
</script>
<template>
  <BudgetLayout
    title="Khởi tạo và tính dự toán"
    screen="PB03 · Thiết lập"
    subtitle="Dự báo từ dữ liệu đã duyệt, độc lập với kết quả chấm công thực tế."
  >
    <div class="pb-form">
      <div v-if="error" role="alert" class="pb-error">{{ error }}</div>
      <div v-if="month !== current" class="pb-note pb-warning">
        Prototype chỉ cho thao tác với kỳ hiện tại.
        <RouterLink :to="{ name: 'budget-reports', query: { period: month } }"
          >Xem báo cáo kỳ này</RouterLink
        >.
      </div>
      <div v-else-if="existing" class="pb-note">
        Tháng này đã có hồ sơ {{ existing.id }}. Bạn đang mở thiết lập của phiên bản
        {{ latestVersion(existing).number }}, không tạo hồ sơ trùng.
        <RouterLink :to="{ name: 'budget-detail', params: { id: existing.id } }"
          >Xem hồ sơ</RouterLink
        >.
      </div>
      <div v-if="existing && !writable && month === current" class="pb-note pb-warning">
        Phiên bản hiện tại đã khóa hoặc bạn chưa có quyền chỉnh sửa. Bản đã duyệt được giữ nguyên;
        tạo phiên bản điều chỉnh từ trang chi tiết nếu có quyền.
      </div>
      <form @submit.prevent="save(true)">
        <section class="pb-panel">
          <div class="pb-panel-header">
            <div>
              <h2>Chu kỳ dự toán</h2>
              <p>Một hồ sơ toàn khách sạn cho mỗi tháng.</p>
            </div>
            <span class="pb-muted">Đơn vị tiền tệ: VND</span>
          </div>
          <div class="pb-form-grid">
            <label class="pb-field"
              >Tháng dự toán<input v-model="month" type="month" required
            /></label>
            <label class="pb-field"
              >Ngày bắt đầu đợt lập<input :value="window.from" type="date" disabled
            /></label>
            <label class="pb-field"
              >Từ ngày<input :value="window.from" type="date" disabled
            /></label>
            <label class="pb-field"
              >Đến ngày<input :value="window.to" type="date" disabled
            /></label>
            <label class="pb-field full">Phạm vi<input value="Toàn khách sạn" disabled /></label>
          </div>
          <p class="pb-caption" style="margin-top: 14px; margin-bottom: 0">
            Đợt lập dự kiến bắt đầu ngày 20. Ngày tạo hồ sơ ghi nhận thời điểm thực hiện; hai mốc
            này được hiển thị riêng.
          </p>
        </section>
        <div class="pb-grid">
          <section class="pb-panel">
            <h2>Nguồn nhân sự & giả định</h2>
            <label class="pb-field" style="margin-top: 18px"
              >Bộ dữ liệu minh họa<select v-model="source" :disabled="!writable">
                <option value="complete">Hồ sơ đầy đủ · 12 nhân sự</option>
                <option value="issues">Hồ sơ có lỗi · Kiểm tra bước rà soát</option>
              </select></label
            >
            <p class="pb-note" style="margin-top: 18px">{{ defaultAssumption }}</p>
            <p class="pb-muted">
              Lịch làm việc giả định 6 ngày/tuần; mức tiền và tỷ lệ chỉ là chính sách mẫu. Không lấy
              giờ vào/ra, nghỉ phép, tăng ca hoặc ca đêm thực tế.
            </p>
          </section>
          <section class="pb-panel">
            <h2>Nguồn dữ liệu tính dự toán</h2>
            <ul class="pb-sources">
              <li v-for="item in sources" :key="item">
                <i class="pi pi-check-circle" aria-hidden="true" />{{ item }}
              </li>
            </ul>
          </section>
        </div>
        <div class="pb-note">
          Thiếu lương hợp đồng hoặc cơ sở đóng BHXH sẽ tạo lỗi rà soát. Không dùng lương hợp đồng để
          thay thế mức đóng BHXH bị thiếu.
        </div>
        <footer class="pb-footer">
          <AppButton
            label="Hủy"
            type="button"
            severity="secondary"
            text
            @click="router.push({ name: 'budget-list' })"
          />
          <AppButton
            label="Lưu nháp"
            type="button"
            severity="secondary"
            outlined
            :disabled="!writable"
            @click="save(false)"
          />
          <AppButton
            label="Tính dự toán"
            type="submit"
            icon="pi pi-calculator"
            :disabled="!writable"
          />
        </footer>
      </form>
    </div>
  </BudgetLayout>
</template>
