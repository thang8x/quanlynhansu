<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import Dialog from 'primevue/dialog';
import Paginator from 'primevue/paginator';
import Select from 'primevue/select';
import AppButton from '@/components/common/AppButton.vue';
import AppDrawer from '@/components/common/AppDrawer.vue';
import { useAuth } from '@/composables/useAuth';
import { usePermission } from '@/composables/usePermission';
import MonthlyCalculationResult from './MonthlyCalculationResult.vue';
import { useReconciliation } from './useReconciliation';
import type { Issue, IssueFilter, ReconciliationException } from './reconciliation.service';
import './reconciliation.css';

const auth = useAuth();
const permission = usePermission();
const canRead = computed(
  () => (auth.role === 'Admin' || auth.role === 'HR Staff') && permission.can('attendance'),
);
const canCalculate = computed(() => canRead.value && permission.can('attendance', 'edit'));
const {
  step,
  updateQuery,
  periods,
  period,
  periodId,
  scheduleOverlaps,
  runPage,
  runs,
  runId,
  detail,
  rules,
  issues,
  exceptions,
  history,
  issuePage,
  exceptionPage,
  historyPage,
  showExceptions,
  showHistory,
  applyIssueFilter,
  calculation,
  calculate,
  refresh,
} = useReconciliation(() => canRead.value);
const run = computed(() => detail.data?.lanChay);
const canRunCalculation = computed(
  () =>
    canCalculate.value &&
    !periods.loading &&
    !periods.error &&
    (period.value?.trangThai === 'O' || period.value?.trangThai === 'R'),
);
const confirmCalculation = ref(false);
const detailOpen = ref(false);
const selectedIssue = ref<Issue>();
const selectedException = ref<ReconciliationException>();
const emptyFilter = () => ({
  maNhanVien: '',
  maBoPhan: '',
  tuNgay: '',
  denNgay: '',
  maQuyTac: '',
  trangThai: '',
  mucDo: '',
  onlyBlocking: false,
});
const filters = reactive(emptyFilter());
const filterError = ref('');
const periodOptions = computed(
  () =>
    periods.data?.map((item) => ({
      id: String(item.id),
      label: item.maKy || `${String(item.thang).padStart(2, '0')}/${item.nam}`,
    })) ?? [],
);
const runOptions = computed(() => {
  const items = runs.data?.items ?? [];
  return run.value && !items.some((item) => String(item.id) === String(run.value?.id))
    ? [run.value, ...items]
    : items;
});
const summary = computed(() => {
  const counts = new Map<string, number>();
  for (const row of detail.data?.tongHop ?? [])
    counts.set(row.maQuyTacId, (counts.get(row.maQuyTacId) ?? 0) + Number(row.soLuong));
  return counts;
});
const ruleOptions = computed(() => [
  ...new Set([...(rules.data?.map((rule) => rule.maQuyTac) ?? []), ...summary.value.keys()]),
]);
const ruleByCode = computed(() => new Map(rules.data?.map((rule) => [rule.maQuyTac, rule])));
const issueStatuses = computed(() => [
  ...new Set(detail.data?.tongHop.map((row) => row.trangThai)),
]);
const runLabels: Record<string, string> = {
  RUNING: 'Đang chạy',
  COMPLETED: 'Đã chạy xong',
  FAILED: 'Chạy thất bại',
  CANCELLED: 'Đã hủy',
};
const scopeLabels: Record<string, string> = {
  ALL: 'Toàn công ty',
  DEPARTMENT: 'Bộ phận',
  EMPLOYEE: 'Nhân viên',
};
const formatNumber = (value: number) => new Intl.NumberFormat('vi-VN').format(value);
function displayDate(value?: string | null) {
  return value ? value.slice(0, 10).split('-').reverse().join('/') : '—';
}
function displayTime(value?: string | null) {
  return value ? `${displayDate(value)} · ${value.slice(11, 16)}` : '—';
}

const steps = computed(() => [
  {
    title: 'Chuẩn bị dữ liệu',
    icon: 'pi-database',
    owner: 'HR',
    status: scheduleOverlaps.error ? 'Lỗi kiểm tra ca' : scheduleOverlaps.data ? 'Kiểm tra một phần' : 'Kiểm tra nguồn',
    tone: scheduleOverlaps.error ? 'danger' : 'info',
    metric: scheduleOverlaps.data
      ? `${formatNumber(scheduleOverlaps.data.length)} kết quả kiểm tra ca`
      : 'Xem phân công chồng chéo',
    description: 'Kiểm tra kỳ công và dữ liệu nguồn trước khi tính công.',
  },
  {
    title: 'Tính & kiểm tra',
    icon: 'pi-calculator',
    owner: 'HR',
    status: calculation.pending
      ? 'Đang tính'
      : calculation.error || calculation.result?.isResults === false
        ? 'Tính thất bại'
        : calculation.result?.isResults
          ? 'Đã tính công'
          : 'Đã tích hợp',
    tone: calculation.error || calculation.result?.isResults === false ? 'danger' : calculation.result ? 'success' : 'info',
    metric: calculation.result?.data?.result == null
      ? undefined
      : `Mã kết quả: ${calculation.result.data.result}`,
    description: 'Chạy tính công cho kỳ đã chọn và kiểm tra kết quả trả về.',
  },
  {
    title: 'Đối soát bất thường',
    icon: 'pi-search',
    owner: 'HR',
    status: detail.error
      ? 'Lỗi tải dữ liệu'
      : run.value
        ? runLabels[run.value.trangThai] || run.value.trangThai
        : 'Chưa có lần chạy',
    tone: detail.error || run.value?.trangThai === 'FAILED' ? 'danger' : 'info',
    metric: run.value
      ? `${formatNumber(run.value.tongBatThuong)} bất thường`
      : 'Xem dữ liệu đối soát',
    description: 'Xem bất thường và ngoại lệ từ lần đối soát đã lưu.',
  },
  {
    title: 'HOD xác nhận',
    icon: 'pi-users',
    owner: 'HOD',
    status: 'Chưa tích hợp',
    tone: 'neutral',
    metric: 'Xác nhận theo bộ phận',
    description: 'Xác nhận kết quả công của từng bộ phận.',
  },
  {
    title: 'HR kiểm tra & chốt',
    icon: 'pi-lock',
    owner: 'HR',
    status: run.value?.daChot ? 'Đã chốt' : 'Chưa tích hợp',
    tone: run.value?.daChot ? 'success' : 'neutral',
    metric: run.value?.daChot ? displayTime(run.value.chotLuc) : 'Kiểm tra điều kiện chốt',
    description: 'Xem trạng thái chốt do hệ thống ghi nhận cho lần đối soát.',
  },
  {
    title: 'Bàn giao Payroll',
    icon: 'pi-send',
    owner: 'HR / Payroll',
    status: 'Chưa tích hợp',
    tone: 'neutral',
    metric: 'Bàn giao kết quả đã chốt',
    description: 'Theo dõi phiên bản và biên nhận bàn giao công cho Payroll.',
  },
]);
const currentStep = computed(() => steps.value[step.value - 1]);

watch([periodId, runId], () => {
  detailOpen.value = false;
  confirmCalculation.value = false;
  Object.assign(filters, emptyFilter());
  filterError.value = '';
});
watch(step, () => {
  detailOpen.value = false;
});

function submitFilters() {
  filterError.value = '';
  if (filters.tuNgay && filters.denNgay && filters.tuNgay > filters.denNgay) {
    filterError.value = 'Ngày kết thúc phải từ ngày bắt đầu trở đi.';
    return;
  }
  const applied: IssueFilter = {
    maNhanVien: filters.maNhanVien.trim() || undefined,
    maBoPhan: filters.maBoPhan.trim() || undefined,
    tuNgay: filters.tuNgay || undefined,
    denNgay: filters.denNgay || undefined,
    maQuyTac: filters.maQuyTac || undefined,
    trangThai: filters.trangThai.trim() || undefined,
    mucDo: filters.mucDo.trim() || undefined,
    onlyBlocking: filters.onlyBlocking,
  };
  applyIssueFilter(applied);
}
function resetFilters() {
  Object.assign(filters, emptyFilter());
  submitFilters();
}
function inspectIssue(issue: Issue) {
  selectedException.value = undefined;
  selectedIssue.value = issue;
  detailOpen.value = true;
}
function inspectException(exception: ReconciliationException) {
  selectedIssue.value = undefined;
  selectedException.value = exception;
  detailOpen.value = true;
}
function confirm() {
  if (!canRunCalculation.value || !confirmCalculation.value || calculation.pending) return;
  confirmCalculation.value = false;
  void calculate();
}
</script>

<template>
  <main class="recon-workspace">
    <header class="rc-header">
      <div>
        <p class="rc-eyebrow">
          <i
            class="pi pi-clock"
            aria-hidden="true"
          /> Chấm công / Đối soát
        </p>
        <h1>Đối soát công</h1>
        <p class="rc-muted">
          Kiểm tra dữ liệu, theo dõi bất thường và trạng thái chốt theo kỳ.
        </p>
      </div>
      <div
        v-if="canRead"
        class="rc-actions"
      >
        <AppButton
          label="Làm mới"
          icon="pi pi-refresh"
          outlined
          :disabled="periods.loading || runs.loading || detail.loading || calculation.pending"
          @click="refresh"
        />
        <AppButton
          label="Lịch sử"
          icon="pi pi-history"
          severity="secondary"
          :disabled="!run || detail.loading"
          @click="showHistory = true"
        />
      </div>
    </header>

    <div
      v-if="!canRead"
      class="rc-state rc-card"
      role="status"
    >
      <i
        class="pi pi-lock"
        aria-hidden="true"
      />
      <div>
        <strong>Không có quyền xem dữ liệu đối soát</strong>
        <p>Quyền đọc hiện dành cho Admin và HR Staff.</p>
      </div>
    </div>

    <template v-else>
      <section
        class="rc-card rc-context"
        aria-label="Kỳ và lần đối soát"
      >
        <div class="rc-controls">
          <label
            class="rc-field"
            for="rc-period"
          >
            <span>Kỳ chấm công</span>
            <Select
              input-id="rc-period"
              :model-value="periodId || null"
              :options="periodOptions"
              option-label="label"
              option-value="id"
              filter
              placeholder="Chọn kỳ"
              :loading="periods.loading"
              :disabled="periods.loading || calculation.pending"
              @update:model-value="updateQuery({ kyChamCongId: $event, doiSoatCongId: undefined })"
            />
          </label>
          <label
            class="rc-field"
            for="rc-run"
          >
            <span>Lần chạy đối soát</span>
            <select
              id="rc-run"
              :value="runId"
              :disabled="runs.loading || !period || !runOptions.length"
              @change="
                updateQuery({
                  doiSoatCongId: ($event.target as HTMLSelectElement).value || undefined,
                })
              "
            >
              <option value="">Chọn lần chạy</option>
              <option
                v-for="item in runOptions"
                :key="item.id"
                :value="String(item.id)"
              >
                Lần {{ item.lanChay }} · {{ runLabels[item.trangThai] || item.trangThai }}
                {{ item.daChot ? ' · Đã chốt' : '' }}
              </option>
            </select>
          </label>
          <div class="rc-field">
            <span>Phạm vi lần chạy</span>
            <strong>{{ run ? scopeLabels[run.phamVi] || run.phamVi : '—' }}</strong>
            <small v-if="run?.maBoPhan">Bộ phận {{ run.maBoPhan }}</small>
          </div>
          <div class="rc-field">
            <span>Kỳ dữ liệu</span>
            <strong v-if="period">{{ displayDate(period.tuNgay) }} – {{ displayDate(period.denNgay) }}</strong>
            <strong v-else>—</strong>
            <small v-if="run">Cập nhật lần chạy {{ displayTime(run.ketThucLuc || run.batDauLuc) }}</small>
          </div>
        </div>
        <Paginator
          v-if="(runs.data?.totalPages ?? 0) > 1"
          :first="(runPage - 1) * 20"
          :rows="20"
          :total-records="Number(runs.data?.totalRecords)"
          template="PrevPageLink CurrentPageReport NextPageLink"
          @page="runPage = $event.page + 1"
        />
        <p
          v-if="periods.error || runs.error || detail.error"
          class="rc-banner rc-error"
          role="alert"
        >
          {{ periods.error || runs.error || detail.error }}
        </p>
        <p
          v-else-if="periods.loading || runs.loading || detail.loading"
          class="rc-muted"
          role="status"
        >
          <i
            class="pi pi-spin pi-spinner"
            aria-hidden="true"
          /> Đang tải dữ liệu đối soát…
        </p>
        <p
          v-else-if="!period"
          class="rc-muted"
        >
          Chưa có kỳ chấm công. <RouterLink to="/attendance/periods">
            Xem danh sách kỳ
          </RouterLink>
        </p>
      </section>

      <nav
        class="rc-stepper"
        aria-label="Quy trình đối soát công"
      >
        <button
          v-for="(item, index) in steps"
          :key="item.title"
          type="button"
          class="rc-step"
          :aria-current="step === index + 1 ? 'step' : undefined"
          @click="updateQuery({ step: String(index + 1) })"
        >
          <span class="rc-step-top"><i
            :class="['pi', item.icon]"
            aria-hidden="true"
          /><span>{{ String(index + 1).padStart(2, '0') }} / 06</span></span>
          <span class="rc-owner">{{ item.owner }}</span>
          <strong>{{ item.title }}</strong>
          <span class="rc-muted rc-step-metric">{{ item.metric }}</span>
          <span
            class="rc-badge"
            :class="item.tone"
          >{{ item.status }}</span>
        </button>
      </nav>

      <section
        class="rc-card rc-panel"
        :aria-label="currentStep.title"
      >
        <header class="rc-panel-head">
          <div>
            <p class="rc-eyebrow">
              Bước {{ step }} / 6 · {{ currentStep.owner }}
            </p>
            <h2>{{ currentStep.title }}</h2>
            <p class="rc-muted">
              {{ currentStep.description }}
            </p>
          </div>
          <AppButton
            v-if="step === 2 && canCalculate"
            label="Tính công"
            icon="pi pi-calculator"
            :loading="calculation.pending"
            :disabled="!canRunCalculation || calculation.pending"
            @click="confirmCalculation = true"
          />
        </header>

        <template v-if="step === 1">
          <p class="rc-banner">
            <i
              class="pi pi-info-circle"
              aria-hidden="true"
            /> Hệ thống hỗ trợ kiểm tra phân công chồng chéo. API xác nhận mức sẵn sàng của toàn bộ
            nguồn dữ liệu chưa được tích hợp.
          </p>
          <div class="rc-actions rc-links">
            <RouterLink to="/attendance/periods">
              Kỳ chấm công <i class="pi pi-arrow-up-right" />
            </RouterLink>
            <RouterLink to="/attendance/raw-data">
              Log chấm công <i class="pi pi-arrow-up-right" />
            </RouterLink>
            <RouterLink to="/schedules/assign">
              Lịch phân công <i class="pi pi-arrow-up-right" />
            </RouterLink>
          </div>
          <section aria-label="Phân công chồng chéo">
            <h3>Phân công chồng chéo</h3>
            <p class="rc-muted">
              Kiểm tra C03 và C05 theo kỳ chấm công. Kết quả chỉ dùng để xem trước.
            </p>
          </section>
          <p
            v-if="scheduleOverlaps.loading"
            class="rc-state"
            role="status"
          >
            Đang kiểm tra phân công chồng chéo…
          </p>
          <div
            v-else-if="scheduleOverlaps.error"
            class="rc-banner rc-error"
            role="alert"
          >
            {{ scheduleOverlaps.error }}
            <button
              type="button"
              @click="scheduleOverlaps.reload"
            >
              Thử lại
            </button>
          </div>
          <p
            v-else-if="!period"
            class="rc-state"
          >
            Chọn kỳ chấm công để kiểm tra phân công.
          </p>
          <p
            v-else-if="!scheduleOverlaps.data?.length"
            class="rc-state"
          >
            Không phát hiện phân công chồng chéo trong kỳ.
          </p>
          <DataTable
            v-else
            :value="scheduleOverlaps.data"
            :paginator="scheduleOverlaps.data.length > 20"
            :rows="20"
            scrollable
            :table-style="{ minWidth: '42rem' }"
            aria-label="Kết quả kiểm tra phân công chồng chéo"
          >
            <Column header="Ngày công">
              <template #body="{ data }">
                {{ displayDate(data.ngayCong) }}
              </template>
            </Column>
            <Column
              field="maNhanVien"
              header="Mã nhân viên"
            />
            <Column
              field="maBoPhan"
              header="Bộ phận"
            />
            <Column
              field="maQuyTac"
              header="Quy tắc"
            />
            <Column header="Hai phân công">
              <template #body="{ data }">
                {{ data.phanCongCaId }} / {{ data.phanCongCaLienQuanId }}
              </template>
            </Column>
            <Column header="Khoảng chồng chéo">
              <template #body="{ data }">
                {{ displayTime(data.thoiGianChongCheoTu) }} – {{ displayTime(data.thoiGianChongCheoDen) }}
              </template>
            </Column>
          </DataTable>
        </template>

        <template v-else-if="step === 2">
          <p
            v-if="calculation.error"
            class="rc-banner rc-error"
            role="alert"
          >
            {{ calculation.error }}
          </p>
          <p
            v-else-if="calculation.pending"
            class="rc-banner"
            role="status"
          >
            Đang chờ kết quả tính công từ hệ thống…
          </p>
          <p
            v-else-if="!period"
            class="rc-banner"
          >
            Chọn kỳ chấm công để tính và kiểm tra dữ liệu.
          </p>
          <p
            v-else-if="!canRunCalculation"
            class="rc-banner"
          >
            Kỳ này không mở cho thao tác tính công.
          </p>
          <MonthlyCalculationResult
            v-if="calculation.result"
            :result="calculation.result.data"
            :message="calculation.result.message"
            :success="calculation.result.isResults"
          />
          <div class="rc-links">
            <RouterLink to="/attendance/daily">
              Xem bảng chấm công ngày <i class="pi pi-arrow-up-right" />
            </RouterLink>
          </div>
        </template>

        <template v-else-if="step === 3">
          <p class="rc-banner">
            <i
              class="pi pi-info-circle"
              aria-hidden="true"
            />
            Backend hiện chưa có API tạo hoặc chạy lần đối soát và xử lý ngoại lệ. Màn hình hiển thị
            dữ liệu của các lần chạy đã có.
          </p>
          <p
            v-if="!run"
            class="rc-state"
            role="status"
          >
            <i
              class="pi pi-folder-open"
              aria-hidden="true"
            />
            {{
              runs.loading || detail.loading
                ? 'Đang tải lần chạy…'
                : detail.error || runs.error
                  ? 'Chưa tải được lần chạy.'
                  : 'Chưa có lần đối soát cho kỳ đã chọn.'
            }}
          </p>
          <template v-else>
            <div class="rc-metrics">
              <div>
                <span>Nhân viên</span><strong>{{ formatNumber(run.tongNhanVien) }}</strong>
              </div>
              <div>
                <span>Bất thường</span><strong>{{ formatNumber(run.tongBatThuong) }}</strong>
              </div>
              <div>
                <span>Lần chạy</span><strong>#{{ run.lanChay }}</strong><small>ID {{ run.id }}</small>
              </div>
              <div>
                <span>Trạng thái chốt</span><strong>{{ run.daChot ? 'Đã chốt' : 'Chưa chốt' }}</strong>
              </div>
            </div>
            <div
              class="rc-section-nav"
              role="group"
              aria-label="Dữ liệu lần chạy"
            >
              <button
                type="button"
                :aria-pressed="!showExceptions"
                @click="showExceptions = false"
              >
                Bất thường
              </button>
              <button
                type="button"
                :aria-pressed="showExceptions"
                @click="showExceptions = true"
              >
                Ngoại lệ
              </button>
            </div>

            <template v-if="!showExceptions">
              <form
                class="rc-filter"
                @submit.prevent="submitFilters"
              >
                <label class="rc-field">Quy tắc
                  <select v-model="filters.maQuyTac">
                    <option value="">Tất cả quy tắc</option>
                    <option
                      v-for="code in ruleOptions"
                      :key="code"
                      :value="code"
                    >
                      {{ code
                      }}{{ ruleByCode.get(code) ? ' · ' + ruleByCode.get(code)?.tenQuyTac : '' }}
                      {{ summary.has(code) ? ' (' + summary.get(code) + ')' : '' }}
                    </option>
                  </select>
                </label>
                <label class="rc-field">Mã nhân viên
                  <input
                    v-model="filters.maNhanVien"
                    maxlength="6"
                    placeholder="Ví dụ 000042"
                  >
                </label>
                <label class="rc-field">Bộ phận
                  <input
                    v-model="filters.maBoPhan"
                    maxlength="2"
                    placeholder="Mã bộ phận"
                  >
                </label>
                <label class="rc-field">Trạng thái
                  <select v-model="filters.trangThai">
                    <option value="">Tất cả trạng thái</option>
                    <option
                      v-for="status in issueStatuses"
                      :key="status"
                    >{{ status }}</option>
                  </select>
                </label>
                <details class="rc-more">
                  <summary>Bộ lọc nâng cao</summary>
                  <div class="rc-filter">
                    <label class="rc-field">Từ ngày <input
                      v-model="filters.tuNgay"
                      type="date"
                    ></label>
                    <label class="rc-field">Đến ngày <input
                      v-model="filters.denNgay"
                      type="date"
                    ></label>
                    <label class="rc-field">Mức độ <input
                      v-model="filters.mucDo"
                      maxlength="15"
                      placeholder="Mã mức độ"
                    ></label>
                    <label class="rc-check"><input
                      v-model="filters.onlyBlocking"
                      type="checkbox"
                    > Có ngoại lệ chặn
                      chốt</label>
                  </div>
                </details>
                <div class="rc-actions rc-filter-actions">
                  <AppButton
                    type="submit"
                    label="Áp dụng"
                    icon="pi pi-filter"
                    :disabled="issues.loading"
                  />
                  <AppButton
                    type="button"
                    label="Xóa lọc"
                    severity="secondary"
                    text
                    @click="resetFilters"
                  />
                </div>
                <p
                  v-if="filterError"
                  class="rc-error rc-banner rc-more"
                  role="alert"
                >
                  {{ filterError }}
                </p>
              </form>
              <p
                v-if="rules.error"
                class="rc-muted"
                role="status"
              >
                Chưa tải được tên quy tắc. Đang hiển thị mã từ lần chạy.
              </p>
              <p
                v-if="issues.loading"
                class="rc-state"
                role="status"
              >
                Đang tải bất thường…
              </p>
              <div
                v-else-if="issues.error"
                class="rc-banner rc-error"
                role="alert"
              >
                {{ issues.error }} <button
                  type="button"
                  @click="issues.reload"
                >
                  Thử lại
                </button>
              </div>
              <p
                v-else-if="!issues.data?.items.length"
                class="rc-state"
              >
                Không có bất thường phù hợp.
              </p>
              <template v-else>
                <div
                  class="rc-table-wrap"
                  role="region"
                  aria-label="Danh sách bất thường"
                  tabindex="0"
                >
                  <table class="rc-table">
                    <thead>
                      <tr>
                        <th>Ngày công</th>
                        <th>Nhân viên</th>
                        <th>Quy tắc</th>
                        <th>Mức độ</th>
                        <th>Trạng thái</th>
                        <th>Chi tiết</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr
                        v-for="issue in issues.data.items"
                        :key="issue.id"
                      >
                        <td data-label="Ngày công">
                          {{ displayDate(issue.ngayCong) }}
                        </td>
                        <td data-label="Nhân viên">
                          <strong>{{ issue.maNhanVien }}</strong><small>{{ issue.maBoPhan || '—' }}</small>
                        </td>
                        <td data-label="Quy tắc">
                          <strong>{{ issue.maQuyTacId }}</strong><small>{{ ruleByCode.get(issue.maQuyTacId)?.tenQuyTac }}</small>
                        </td>
                        <td data-label="Mức độ">
                          {{ issue.mucDo }}
                        </td>
                        <td data-label="Trạng thái">
                          <span class="rc-badge neutral">{{ issue.trangThai }}</span>
                        </td>
                        <td data-label="Chi tiết">
                          <button
                            type="button"
                            class="rc-text-button"
                            @click="inspectIssue(issue)"
                          >
                            Xem chi tiết <i class="pi pi-angle-right" />
                          </button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <Paginator
                  :first="(issuePage - 1) * 20"
                  :rows="20"
                  :total-records="Number(issues.data.totalRecords)"
                  template="PrevPageLink CurrentPageReport NextPageLink"
                  @page="issuePage = $event.page + 1"
                />
              </template>
            </template>

            <template v-else>
              <p
                v-if="exceptions.loading"
                class="rc-state"
                role="status"
              >
                Đang tải ngoại lệ…
              </p>
              <div
                v-else-if="exceptions.error"
                class="rc-banner rc-error"
                role="alert"
              >
                {{ exceptions.error }}
                <button
                  type="button"
                  @click="exceptions.reload"
                >
                  Thử lại
                </button>
              </div>
              <p
                v-else-if="!exceptions.data?.items.length"
                class="rc-state"
              >
                Lần chạy chưa có ngoại lệ.
              </p>
              <template v-else>
                <div
                  class="rc-table-wrap"
                  role="region"
                  aria-label="Danh sách ngoại lệ"
                  tabindex="0"
                >
                  <table class="rc-table">
                    <thead>
                      <tr>
                        <th>Loại ngoại lệ</th>
                        <th>ID bất thường</th>
                        <th>Trạng thái</th>
                        <th>Chặn chốt</th>
                        <th>Chi tiết</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr
                        v-for="item in exceptions.data.items"
                        :key="item.maNgoaiLe"
                      >
                        <td data-label="Loại ngoại lệ">
                          {{ item.maLoaiNgoaiLe }}
                        </td>
                        <td data-label="ID bất thường">
                          {{ item.maChiTiet }}
                        </td>
                        <td data-label="Trạng thái">
                          {{ item.trangThaiXuLy }}
                        </td>
                        <td data-label="Chặn chốt">
                          {{ item.chanChotCong ? 'Có' : 'Không' }}
                        </td>
                        <td data-label="Chi tiết">
                          <button
                            type="button"
                            class="rc-text-button"
                            @click="inspectException(item)"
                          >
                            Xem chi tiết <i class="pi pi-angle-right" />
                          </button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <Paginator
                  :first="(exceptionPage - 1) * 20"
                  :rows="20"
                  :total-records="Number(exceptions.data.totalRecords)"
                  template="PrevPageLink CurrentPageReport NextPageLink"
                  @page="exceptionPage = $event.page + 1"
                />
              </template>
            </template>
          </template>
        </template>

        <p
          v-else-if="step === 4"
          class="rc-banner"
        >
          <i
            class="pi pi-info-circle"
            aria-hidden="true"
          /> Chưa tích hợp quy trình xác nhận theo
          bộ phận.
        </p>

        <template v-else-if="step === 5">
          <dl
            v-if="run"
            class="rc-detail-grid"
          >
            <div>
              <dt>Trạng thái lần chạy</dt>
              <dd>{{ runLabels[run.trangThai] || run.trangThai }}</dd>
            </div>
            <div>
              <dt>Kết quả chốt</dt>
              <dd>{{ run.daChot ? 'Đã chốt' : 'Chưa chốt' }}</dd>
            </div>
            <div v-if="run.daChot">
              <dt>Thời điểm chốt</dt>
              <dd>{{ displayTime(run.chotLuc) }}</dd>
            </div>
            <div v-if="run.daChot">
              <dt>Người chốt</dt>
              <dd>{{ run.nguoiChot || '—' }}</dd>
            </div>
            <div v-if="run.ghiChuChot">
              <dt>Ghi chú</dt>
              <dd>{{ run.ghiChuChot }}</dd>
            </div>
          </dl>
          <p class="rc-banner">
            <i
              class="pi pi-lock"
              aria-hidden="true"
            /> Chưa tích hợp kiểm tra điều kiện và thao tác
            chốt đối soát.
          </p>
        </template>

        <p
          v-else
          class="rc-banner"
        >
          <i
            class="pi pi-info-circle"
            aria-hidden="true"
          />
          Chưa tích hợp bàn giao dữ liệu và phát hành biên nhận Payroll.
        </p>
      </section>
    </template>

    <Dialog
      v-model:visible="confirmCalculation"
      modal
      header="Xác nhận tính công"
    >
      <p>
        Tính công toàn công ty cho kỳ <strong>{{ period?.maKy }}</strong>, từ {{ displayDate(period?.tuNgay) }} đến {{ displayDate(period?.denNgay) }}.
      </p>
      <p>Kết quả được lưu theo từng ngày. Nếu có lỗi, dữ liệu các ngày đã chạy vẫn được giữ.</p>
      <template #footer>
        <AppButton
          label="Hủy"
          severity="secondary"
          text
          @click="confirmCalculation = false"
        />
        <AppButton
          label="Xác nhận tính công"
          :disabled="!canRunCalculation || calculation.pending"
          @click="confirm"
        />
      </template>
    </Dialog>

    <AppDrawer
      v-model:visible="detailOpen"
      position="right"
      class="rc-drawer"
      :header="selectedIssue ? 'Chi tiết bất thường' : 'Chi tiết ngoại lệ'"
    >
      <template v-if="selectedIssue">
        <h3>
          {{ selectedIssue.maQuyTacId }} ·
          {{ ruleByCode.get(selectedIssue.maQuyTacId)?.tenQuyTac || 'Bất thường' }}
        </h3>
        <p>{{ selectedIssue.moTa || ruleByCode.get(selectedIssue.maQuyTacId)?.moTa }}</p>
        <p
          v-if="['W2', 'W3', 'W4'].includes(selectedIssue.maQuyTacId)"
          class="rc-banner"
        >
          Cảnh báo cần xác minh với dữ liệu nguồn trước khi kết luận.
        </p>
        <dl class="rc-detail-grid">
          <div>
            <dt>ID bất thường</dt>
            <dd>{{ selectedIssue.id }}</dd>
          </div>
          <div>
            <dt>Ngày công</dt>
            <dd>{{ displayDate(selectedIssue.ngayCong) }}</dd>
          </div>
          <div>
            <dt>Mã nhân viên</dt>
            <dd>{{ selectedIssue.maNhanVien }}</dd>
          </div>
          <div>
            <dt>Bộ phận</dt>
            <dd>{{ selectedIssue.maBoPhan || '—' }}</dd>
          </div>
          <div>
            <dt>ID phân công</dt>
            <dd>{{ selectedIssue.phanCongCaId ?? '—' }}</dd>
          </div>
          <div>
            <dt>Mức độ / Trạng thái</dt>
            <dd>{{ selectedIssue.mucDo }} / {{ selectedIssue.trangThai }}</dd>
          </div>
          <div>
            <dt>Dự kiến</dt>
            <dd>{{ selectedIssue.giaTriDuKien ?? 'Chưa có dữ liệu' }}</dd>
          </div>
          <div>
            <dt>Thực tế</dt>
            <dd>{{ selectedIssue.giaTriThucTe ?? 'Chưa có dữ liệu' }}</dd>
          </div>
        </dl>
      </template>
      <template v-else-if="selectedException">
        <h3>{{ selectedException.maLoaiNgoaiLe }}</h3>
        <p>{{ selectedException.noiDung }}</p>
        <dl class="rc-detail-grid">
          <div>
            <dt>ID bất thường</dt>
            <dd>{{ selectedException.maChiTiet }}</dd>
          </div>
          <div>
            <dt>Trạng thái</dt>
            <dd>{{ selectedException.trangThaiXuLy }}</dd>
          </div>
          <div>
            <dt>Chặn chốt</dt>
            <dd>{{ selectedException.chanChotCong ? 'Có' : 'Không' }}</dd>
          </div>
          <div>
            <dt>Hướng xử lý</dt>
            <dd>{{ selectedException.huongXuLy || '—' }}</dd>
          </div>
          <div>
            <dt>Người xử lý</dt>
            <dd>{{ selectedException.nguoiXuLy || '—' }}</dd>
          </div>
          <div>
            <dt>Thời điểm</dt>
            <dd>{{ displayTime(selectedException.ngayXuLy) }}</dd>
          </div>
          <div>
            <dt>Lý do</dt>
            <dd>{{ selectedException.lyDoXuLy || '—' }}</dd>
          </div>
        </dl>
      </template>
    </AppDrawer>

    <AppDrawer
      v-model:visible="showHistory"
      position="right"
      header="Lịch sử đối soát"
      class="rc-drawer"
    >
      <p class="rc-muted">
        Lần chạy #{{ run?.lanChay }} · ID {{ run?.id }}
      </p>
      <p
        v-if="history.loading"
        role="status"
      >
        Đang tải lịch sử…
      </p>
      <div
        v-else-if="history.error"
        class="rc-banner rc-error"
        role="alert"
      >
        {{ history.error }} <button
          type="button"
          @click="history.reload"
        >
          Thử lại
        </button>
      </div>
      <p
        v-else-if="!history.data?.items.length"
        class="rc-state"
      >
        Chưa có lịch sử cho lần chạy này.
      </p>
      <template v-else>
        <ol class="rc-history">
          <li
            v-for="entry in history.data.items"
            :key="entry.maLichSu"
          >
            <strong>{{ entry.hanhDong }}</strong>
            <small>{{ displayTime(entry.thoiGian) }} · {{ entry.nguoiThucHien }}</small>
            <p v-if="entry.lyDo || entry.ghiChu">
              {{ entry.lyDo || entry.ghiChu }}
            </p>
            <small v-if="entry.maChiTiet">ID bất thường {{ entry.maChiTiet }}</small>
            <small v-if="entry.correlationId">Mã theo dõi {{ entry.correlationId }}</small>
          </li>
        </ol>
        <Paginator
          :first="(historyPage - 1) * 20"
          :rows="20"
          :total-records="Number(history.data.totalRecords)"
          template="PrevPageLink CurrentPageReport NextPageLink"
          @page="historyPage = $event.page + 1"
        />
      </template>
    </AppDrawer>
  </main>
</template>
