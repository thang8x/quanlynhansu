<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import AppButton from '@/components/common/AppButton.vue';
import { usePermission } from '@/composables/usePermission';
import { useConfirm } from '@/composables/useConfirm';
import { currency } from '@/utils/currency';
import { getApiErrorMessage } from '@/utils/error-message';
import { exportCsv } from '@/utils/export';
import type { HrRecord } from '@/types/common';
import PayrollSetupPanel from './PayrollSetupPanel.vue';
import PayrollPreviewTable from './PayrollPreviewTable.vue';
import {
  isPayrollMonth,
  loadPayrollPreview,
  payrollMonth,
  payrollMonthLabel,
  payrollRowIssue,
  payrollTotals,
  readPreview,
  savePreview,
  type PayrollPreview,
} from './payroll-preview';
import './payroll-workspace.css';
import { getPeriod } from '@/modules/attendance-periods/period.service';
import type { AttendancePeriod } from '@/modules/attendance-periods/period.types';
import {
  getPayrollPeriod,
  getPayrollAttendancePeriod,
  savePayrollPeriod,
  changePayrollStatus,
  payrollStatusLabels,
  type PayrollPeriod,
  type PayrollStatus,
} from '@/services/modules/payroll-period.service';

const steps = [
  {
    title: 'Thiết lập kỳ lương',
    icon: 'pi-calendar',
    description: 'Xác định khoảng công áp dụng cho kỳ lương.',
  },
  {
    title: 'Tính lương',
    icon: 'pi-calculator',
    description: 'Nạp kết quả mẫu để đi qua các bước rà soát và chốt lương.',
  },
  {
    title: 'Kiểm tra đối soát',
    icon: 'pi-list-check',
    description: 'Đối chiếu tổng thu nhập, khấu trừ và thực lĩnh trước khi chốt.',
  },
  {
    title: 'Chốt lương – Kết quả',
    icon: 'pi-lock',
    description: 'Xem phiếu lương và xác nhận kết quả cuối kỳ.',
  },
  {
    title: 'Báo cáo',
    icon: 'pi-chart-bar',
    description: 'Đối chiếu quỹ lương và xuất báo cáo của kỳ.',
  },
];
const route = useRoute();
const router = useRouter();
const permission = usePermission();
const confirm = useConfirm();
const canEdit = computed(() => permission.can('payroll', 'edit'));
const canApprove = computed(() => permission.can('payroll', 'approve'));
const currentMonth = payrollMonth();
const isDashboard = computed(() => route.name === 'payroll-dashboard');
const period = computed(() => {
  const month = isDashboard.value ? undefined : route.query.period;
  return isPayrollMonth(month) ? month : currentMonth;
});
const historical = computed(() => period.value < currentMonth);
const operatingPeriod = computed(() => period.value === currentMonth);
const preview = ref<PayrollPreview>({});
const activeStep = ref(0);
const rows = ref<HrRecord[]>([]);
const history = ref<string[]>([]);
const loading = ref(false);
const loadError = ref('');
const formError = ref('');
const notice = ref('');
const payroll = ref<PayrollPeriod | null>(null);
const payrollAttendance = ref<AttendancePeriod | null>(null);
const periodLoading = ref(false);
const periodError = ref('');
const savingPeriod = ref(false);
let periodRequest: AbortController | undefined;
onBeforeUnmount(() => {
  periodRequest?.abort();
  requestVersion += 1;
});
let requestVersion = 0;

const results = computed(() => (historical.value || preview.value.prepared ? rows.value : []));
const totals = computed(() => payrollTotals(results.value));
const issues = computed(() => results.value.filter((row) => payrollRowIssue(row)).length);

const completed = computed(() => [
  payroll.value != null,
  Boolean(preview.value.prepared),
  Boolean(preview.value.reviewed),
  payroll.value != null && ['LOCK', 'ACCEPT', 'COMPLETE'].includes(payroll.value.tinhTrang),
  false,
]);
const nextStep = computed(() => completed.value.findIndex((done) => !done));
const status = computed(() =>
  payroll.value
    ? payrollStatusLabels[payroll.value.tinhTrang]
    : periodLoading.value
      ? 'Đang tải kỳ lương'
      : 'Chưa thiết lập',
);

async function loadPeriodSettings(selected: string) {
  periodRequest?.abort();
  const controller = new AbortController();
  periodRequest = controller;
  periodLoading.value = true;
  periodError.value = '';
  payroll.value = null;
  payrollAttendance.value = null;
  try {
    const saved = await getPayrollPeriod(selected, controller.signal);
    if (controller.signal.aborted || period.value !== selected) return;
    // Kỳ đã lưu đọc đúng liên kết hiện có. Kỳ mới tự tra tháng/năm đang thiết lập.
    const attendance = saved
      ? await getPeriod(saved.kyChamCongId)
      : await getPayrollAttendancePeriod(selected);
    if (controller.signal.aborted || period.value !== selected) return;
    payroll.value = saved;
    payrollAttendance.value = attendance;
    // Khoảng công hiển thị lấy từ kỳ chấm công liên kết, kể cả kỳ nằm qua hai tháng.
    preview.value = {
      ...preview.value,
      setup: attendance
        ? {
            from: attendance.tuNgay.slice(0, 10),
            to: attendance.denNgay.slice(0, 10),
          }
        : undefined,
    };
  } catch (error) {
    if (!controller.signal.aborted) periodError.value = getApiErrorMessage(error);
  } finally {
    if (!controller.signal.aborted) periodLoading.value = false;
  }
}

async function saveSettings(currencyCode: string) {
  if (
    !operatingPeriod.value ||
    !canEdit.value ||
    savingPeriod.value ||
    periodLoading.value ||
    periodError.value ||
    (payroll.value && payroll.value.tinhTrang !== 'TAO_MOI')
  )
    return;
  const selected = period.value;
  const existing = payroll.value;
  savingPeriod.value = true;
  formError.value = '';
  try {
    const [nam, thang] = selected.split('-').map(Number);
    const attendance = existing
      ? payrollAttendance.value
      : await getPayrollAttendancePeriod(selected, true);
    if (!attendance) throw new Error('Không xác định được kỳ chấm công.');
    const saved = await savePayrollPeriod(existing?.id ?? null, {
      nam,
      thang,
      kyChamCongId: attendance.id,
      tienTe: currencyCode,
    });
    if (period.value !== selected) return;
    payroll.value = saved;
    payrollAttendance.value = attendance;
    if (attendance)
      preview.value = {
        ...preview.value,
        setup: { from: attendance.tuNgay.slice(0, 10), to: attendance.denNgay.slice(0, 10) },
      };
    notice.value = existing ? 'Đã cập nhật kỳ lương.' : 'Đã tạo kỳ lương.';
  } catch (error) {
    if (period.value === selected) formError.value = getApiErrorMessage(error);
  } finally {
    savingPeriod.value = false;
  }
}

function requestPayrollStatus(target: PayrollStatus) {
  const saved = payroll.value;
  const expected: Partial<Record<PayrollStatus, PayrollStatus>> = {
    RUNNING: 'TAO_MOI',
    LOCK: 'RUNNING',
    ACCEPT: 'LOCK',
    COMPLETE: 'ACCEPT',
  };
  if (
    !operatingPeriod.value ||
    !saved ||
    saved.tinhTrang !== expected[target] ||
    savingPeriod.value
  )
    return;
  if (target === 'RUNNING' ? !canEdit.value : !canApprove.value) return;
  confirm(
    () => {
      void persistPayrollStatus(saved, target);
    },
    { message: `Xác nhận ${payrollStatusLabels[target].toLowerCase()} cho kỳ ${period.value}?` },
  );
}

async function persistPayrollStatus(saved: PayrollPeriod, target: PayrollStatus) {
  if (
    !operatingPeriod.value ||
    savingPeriod.value ||
    String(payroll.value?.id) !== String(saved.id)
  )
    return;
  savingPeriod.value = true;
  formError.value = '';
  const selected = period.value;
  try {
    const next = await changePayrollStatus(saved.id, target);
    if (period.value === selected) {
      payroll.value = next;
      notice.value = payrollStatusLabels[next.tinhTrang] + '.';
    }
  } catch (error) {
    if (period.value === selected) {
      formError.value = getApiErrorMessage(error);
      // Tải lại trạng thái thực tế sau lỗi hoặc xung đột với người dùng khác.
      await loadPeriodSettings(selected);
    }
  } finally {
    savingPeriod.value = false;
  }
}
const metrics = computed(() => [
  {
    label: 'Tổng khấu trừ',
    value: results.value.length ? currency(totals.value.deductions) : '—',
    icon: 'pi-wallet',
  },
  {
    label: 'Tổng thu nhập',
    value: results.value.length ? currency(totals.value.gross) : '—',
    icon: 'pi-chart-bar',
  },
  {
    label: 'Thực lĩnh',
    value: results.value.length ? currency(totals.value.net) : '—',
    icon: 'pi-credit-card',
  },
  {
    label: 'Nhân viên có kết quả',
    value: results.value.length ? String(results.value.length) : '—',
    icon: 'pi-users',
  },
]);

async function load() {
  const request = ++requestVersion;
  const selected = period.value;
  loading.value = true;
  loadError.value = '';
  rows.value = [];
  try {
    const data = await loadPayrollPreview(selected, currentMonth);
    if (request !== requestVersion) return;
    rows.value = data.rows;
    history.value = data.periods.filter((month) => month < currentMonth);
  } catch (error) {
    if (request === requestVersion) loadError.value = getApiErrorMessage(error);
  } finally {
    if (request === requestVersion) loading.value = false;
  }
}

watch(
  period,
  (selected) => {
    preview.value = readPreview(selected);
    activeStep.value = nextStep.value;
    formError.value = '';
    notice.value = '';
    void load();
    void loadPeriodSettings(selected);
  },
  { immediate: true },
);

function openStep(step: number) {
  activeStep.value = step;
  formError.value = '';
  notice.value = '';
}

function openPeriod(event: Event) {
  const month = (event.target as HTMLInputElement).value;
  if (isPayrollMonth(month))
    void router.replace({
      name: 'payroll-workspace',
      query: month === currentMonth ? {} : { period: month },
    });
}

function update(next: PayrollPreview, message: string) {
  formError.value = '';
  try {
    savePreview(period.value, next);
    preview.value = next;
    notice.value = message;
  } catch (error) {
    formError.value = 'Không thể lưu thiết lập trong trình duyệt. ' + getApiErrorMessage(error);
  }
}

const editable = computed(
  () =>
    operatingPeriod.value &&
    canEdit.value &&
    !savingPeriod.value &&
    !periodError.value &&
    !periodLoading.value &&
    (!payroll.value || ['TAO_MOI', 'RUNNING'].includes(payroll.value.tinhTrang)),
);

function prepareResults() {
  if (!editable.value || !preview.value.setup || !rows.value.length || loading.value) return;
  update({ ...preview.value, prepared: true, reviewed: false }, 'Đã nạp kết quả lương mẫu.');
}

function markReviewed() {
  if (!editable.value || !preview.value.prepared || !results.value.length || issues.value) return;
  update({ ...preview.value, reviewed: true }, 'Đã xác nhận đối soát kỳ mẫu.');
}

const canClose = computed(
  () =>
    operatingPeriod.value &&
    canApprove.value &&
    payroll.value?.tinhTrang === 'RUNNING' &&
    !savingPeriod.value,
);
function closePayroll() {
  requestPayrollStatus('LOCK');
}

function download() {
  if (
    !operatingPeriod.value ||
    !payroll.value ||
    !['LOCK', 'ACCEPT', 'COMPLETE'].includes(payroll.value.tinhTrang) ||
    !results.value.length
  )
    return;
  exportCsv(
    results.value,
    ['employeeId', 'name', 'department', 'gross', 'insurance', 'tax', 'deductions', 'amount'],
    [
      'Mã nhân viên',
      'Họ tên',
      'Bộ phận',
      'Tổng thu nhập',
      'Bảo hiểm',
      'Thuế',
      'Khấu trừ khác',
      'Thực lĩnh',
    ],
    'bao-cao-luong-mau-' + period.value,
  );
}
</script>

<template>
  <main class="payroll-workspace">
    <header class="payroll-cover">
      <div>
        <nav class="payroll-crumb" aria-label="Điều hướng module lương">
          <RouterLink v-if="!isDashboard" :to="{ name: 'payroll-dashboard' }"
            >Tổng quan lương</RouterLink
          >
          <span v-else>Tài chính nhân sự</span>
          <i class="pi pi-angle-right" aria-hidden="true" />
          <span>{{ isDashboard ? 'Bảng lương' : 'Kỳ lương ' + payrollMonthLabel(period) }}</span>
        </nav>
        <h1>
          {{ isDashboard ? 'Tổng quan lương' : 'Bảng lương tháng ' + payrollMonthLabel(period) }}
        </h1>
        <p>Dữ liệu mẫu · Thiết lập và kết quả dùng để xem thử quy trình.</p>
      </div>
      <RouterLink
        v-if="isDashboard"
        class="payroll-primary-link"
        :to="{ name: 'payroll-workspace' }"
      >
        Mở kỳ lương hiện tại <i class="pi pi-arrow-right" aria-hidden="true" />
      </RouterLink>
      <div v-else class="payroll-period-control">
        <label
          >Chọn kỳ lương<input type="month" :value="period" min="2000-01" @change="openPeriod"
        /></label>
        <span class="payroll-status">{{ status }}</span>
      </div>
    </header>

    <div v-if="loadError" class="payroll-error" role="alert">
      <span>{{ loadError }}</span>
      <AppButton label="Tải lại" icon="pi pi-refresh" text :disabled="loading" @click="load" />
    </div>
    <div v-if="periodError" class="payroll-error" role="alert">
      {{ periodError }}
      <AppButton
        label="Tải lại kỳ lương"
        text
        :disabled="periodLoading"
        @click="loadPeriodSettings(period)"
      />
    </div>
    <nav
      v-if="!isDashboard && operatingPeriod && payroll"
      class="payroll-actions"
      aria-label="Trạng thái kỳ lương"
    >
      <AppButton
        label="Bắt đầu kỳ lương"
        :disabled="!canEdit || payroll.tinhTrang !== 'TAO_MOI' || savingPeriod"
        @click="requestPayrollStatus('RUNNING')"
      />
      <AppButton
        label="Chốt lương"
        :disabled="!canApprove || payroll.tinhTrang !== 'RUNNING' || savingPeriod"
        @click="requestPayrollStatus('LOCK')"
      />
      <AppButton
        label="Duyệt lương"
        :disabled="!canApprove || payroll.tinhTrang !== 'LOCK' || savingPeriod"
        @click="requestPayrollStatus('ACCEPT')"
      />
      <AppButton
        label="Chuyển lương"
        :disabled="!canApprove || payroll.tinhTrang !== 'ACCEPT' || savingPeriod"
        @click="requestPayrollStatus('COMPLETE')"
      />
    </nav>

    <template v-if="isDashboard">
      <section class="payroll-kpis" aria-label="Chỉ số kỳ lương hiện tại">
        <article v-for="metric in metrics" :key="metric.label" class="payroll-card">
          <i class="pi payroll-kpi-icon" :class="metric.icon" aria-hidden="true" />
          <div>
            <p>{{ metric.label }}</p>
            <strong>{{ metric.value }}</strong>
          </div>
        </article>
      </section>
      <div class="payroll-dashboard-grid">
        <section class="payroll-panel">
          <div class="payroll-panel-title">
            <div>
              <h2>Xử lý kỳ lương hiện tại</h2>
              <p>Thiết lập, tính lương, đối soát và chốt kỳ.</p>
            </div>
            <span class="payroll-status">{{ status }}</span>
          </div>
          <p class="payroll-note">
            Lương thực tế sử dụng kỳ công và các API hiện có. Chức năng dự toán đã chuyển sang mục
            riêng trong Tài chính.
          </p>
          <div class="payroll-actions">
            <RouterLink class="payroll-primary-link" :to="{ name: 'payroll-workspace' }"
              >Mở kỳ lương</RouterLink
            ><RouterLink :to="{ name: 'budget-dashboard' }">Mở dự toán lương</RouterLink>
          </div>
        </section>
        <section class="payroll-panel">
          <div class="payroll-panel-title">
            <div>
              <h2>Các kỳ trước</h2>
              <p>Đối soát và kết quả</p>
            </div>
          </div>
          <p v-if="loading" class="payroll-empty" role="status">Đang tải kỳ lương…</p>
          <p v-else-if="!history.length" class="payroll-empty">Chưa có kỳ trước.</p>
          <ul v-else class="payroll-history">
            <li v-for="month in history" :key="month">
              <RouterLink :to="{ name: 'payroll-workspace', query: { period: month } }">
                <i class="pi pi-calendar" aria-hidden="true" /><span
                  >Tháng {{ payrollMonthLabel(month) }}</span
                ><i class="pi pi-angle-right" aria-hidden="true" />
              </RouterLink>
            </li>
          </ul>
        </section>
      </div>
    </template>

    <template v-else-if="historical">
      <section class="payroll-kpis" aria-label="Tổng kết kỳ lương trước">
        <article class="payroll-card">
          <div>
            <p>Tổng thu nhập của kỳ</p>
            <strong>{{ results.length ? currency(totals.gross) : '—' }}</strong>
          </div>
        </article>
        <article class="payroll-card">
          <div>
            <p>Tổng lương đã chi</p>
            <strong>—</strong>
            <p class="payroll-muted">Chưa có dữ liệu thanh toán</p>
          </div>
        </article>
        <article class="payroll-card">
          <div>
            <p>Tổng Service Charge</p>
            <strong>{{
              results.length
                ? currency(results.reduce((sum, row) => sum + (Number(row.serviceCharge) || 0), 0))
                : '—'
            }}</strong>
          </div>
        </article>
      </section>
      <section class="payroll-panel">
        <div class="payroll-panel-title">
          <div>
            <h2>Báo cáo dự toán của kỳ lương</h2>
            <p>Kỳ quá khứ chỉ đọc. Không thay đổi thiết lập, tính lại hoặc cập nhật trạng thái.</p>
          </div>
        </div>
        <RouterLink class="payroll-primary-link" :to="{ name: 'budget-reports', query: { period } }"
          >Xem báo cáo dự toán tháng {{ payrollMonthLabel(period) }}</RouterLink
        >
      </section>
    </template>

    <template v-else>
      <p v-if="!operatingPeriod" class="payroll-note">
        Chỉ được thao tác với kỳ hiện tại. Kỳ tương lai ở chế độ xem.
      </p>
      <nav class="payroll-steps" aria-label="Quy trình bảng lương">
        <ol>
          <li v-for="(step, index) in steps" :key="step.title">
            <button
              type="button"
              :class="{ active: activeStep === index, done: completed[index] }"
              :aria-current="activeStep === index ? 'step' : undefined"
              @click="openStep(index)"
            >
              <span class="payroll-step-icon"
                ><i
                  class="pi"
                  :class="completed[index] ? 'pi-check' : step.icon"
                  aria-hidden="true"
              /></span>
              <span
                ><small>Bước {{ index + 1 }}</small
                ><strong>{{ step.title }}</strong></span
              >
            </button>
          </li>
        </ol>
      </nav>
      <section class="payroll-panel payroll-step-panel">
        <div class="payroll-panel-title">
          <div>
            <h2>{{ steps[activeStep].title }}</h2>
            <p>{{ steps[activeStep].description }}</p>
          </div>
        </div>
        <p v-if="notice" class="payroll-note" role="status">{{ notice }}</p>
        <p v-if="formError" class="payroll-error" role="alert">{{ formError }}</p>

        <PayrollSetupPanel
          v-if="activeStep === 0"
          :key="period + '-' + activeStep"
          :period="period"
          :preview="preview"
          :employees="rows"
          :loading="periodLoading"
          :payroll="payroll"
          :attendance="payrollAttendance"
          :saving="savingPeriod"
          :editable="editable"
          initial-section="period"
          @save-period="saveSettings"
        />
        <div v-else-if="activeStep === 1" class="payroll-actions">
          <p v-if="!preview.setup">Lưu thiết lập kỳ trước khi nạp kết quả.</p>
          <p v-else-if="loading" role="status">Đang tải dữ liệu mẫu…</p>
          <p v-else-if="!rows.length">Chưa có dữ liệu lương mẫu.</p>
          <p v-else>
            {{
              preview.prepared
                ? results.length + ' nhân viên đã có kết quả mẫu.'
                : rows.length + ' nhân viên có dữ liệu mẫu.'
            }}
          </p>
          <AppButton
            :label="preview.prepared ? 'Nạp lại kết quả mẫu' : 'Nạp kết quả mẫu'"
            icon="pi pi-calculator"
            :disabled="!editable || !preview.setup || !rows.length || loading"
            @click="prepareResults"
          />
        </div>
        <template v-else-if="activeStep === 2 || activeStep === 3">
          <p v-if="loading" class="payroll-empty" role="status">Đang tải kết quả…</p>
          <p v-else-if="!results.length" class="payroll-empty">
            Nạp kết quả mẫu ở bước Tính lương để xem bảng.
          </p>
          <template v-else>
            <div class="payroll-actions">
              <p>{{ activeStep === 2 ? issues + ' dòng cần kiểm tra' : status }}</p>
              <AppButton
                v-if="activeStep === 2"
                label="Xác nhận đối soát"
                icon="pi pi-check"
                :disabled="!editable || !!preview.reviewed || issues > 0"
                @click="markReviewed"
              />
              <AppButton
                v-else
                label="Chốt lương"
                icon="pi pi-lock"
                :disabled="!canClose"
                @click="closePayroll"
              />
            </div>
            <PayrollPreviewTable :key="activeStep" :rows="results" :review="activeStep === 2" />
          </template>
        </template>
        <template v-else>
          <dl class="payroll-report">
            <div v-for="metric in metrics.slice(0, 3)" :key="metric.label">
              <dt>{{ metric.label }}</dt>
              <dd>{{ metric.value }}</dd>
            </div>
          </dl>
          <div class="payroll-actions">
            <p v-if="!payroll || !['LOCK', 'ACCEPT', 'COMPLETE'].includes(payroll.tinhTrang)">
              Chốt kỳ lương để xuất báo cáo.
            </p>
            <AppButton
              label="Xuất CSV"
              icon="pi pi-download"
              outlined
              :disabled="
                !payroll ||
                !['LOCK', 'ACCEPT', 'COMPLETE'].includes(payroll.tinhTrang) ||
                !results.length
              "
              @click="download"
            />
          </div>
        </template>

        <footer class="payroll-step-footer">
          <AppButton
            v-if="activeStep > 0"
            label="Quay lại"
            icon="pi pi-arrow-left"
            text
            @click="openStep(activeStep - 1)"
          />
          <AppButton
            v-if="activeStep < steps.length - 1"
            label="Bước tiếp theo"
            icon="pi pi-arrow-right"
            icon-pos="right"
            outlined
            @click="openStep(activeStep + 1)"
          />
        </footer>
      </section>
    </template>
  </main>
</template>
