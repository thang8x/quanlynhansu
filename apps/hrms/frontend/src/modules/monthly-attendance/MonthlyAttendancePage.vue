<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import { onBeforeRouteLeave, onBeforeRouteUpdate, useRoute } from 'vue-router';
import Dialog from 'primevue/dialog';
import Tabs from 'primevue/tabs';
import TabList from 'primevue/tablist';
import Tab from 'primevue/tab';
import TabPanels from 'primevue/tabpanels';
import TabPanel from 'primevue/tabpanel';
import Select from 'primevue/select';
import AppButton from '@/components/common/AppButton.vue';
import { employeeService } from '@/services/modules/employee.service';
import { usePermissionStore } from '@/stores/permission.store';
import { changePeriodState, listPeriods } from '@/modules/attendance-periods/period.service';
import { periodStatuses, type AttendancePeriod } from '@/modules/attendance-periods/period.types';
import { usePeriodPermissions } from '@/modules/attendance-periods/usePeriodPermissions';
import PeriodStatusTag from '@/modules/attendance-periods/PeriodStatusTag.vue';
import { useToast } from '@/composables/useToast';
import { getApiErrorMessage } from '@/utils/error-message';
import { getAttendanceCloseCheck } from '@/modules/attendance-reconciliation/phase-one.service';
import { useMonthlyCheck } from './useMonthlyCheck';
import AttendanceCheckTab from './AttendanceCheckTab.vue';
import AttendanceCalendar from './AttendanceCalendar.vue';
import {
  executeCalculation,
  exportMonthlyAttendance,
  getDailyAttendance,
  getMonthlyAttendance,
  prepareCalculation,
  validateFilter,
} from './monthly.service';
import { columns, displayDate, fullName, numberText } from './monthly.utils';
import type { DayRow, Employee, Filter, MonthRow, PreparedCalculation } from './monthly.types';
import printStyles from './monthly.css?raw';
import './monthly.css';
const nowParts = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Bangkok',
  year: 'numeric',
  month: '2-digit',
}).formatToParts(new Date());
const draft = reactive<Filter>({
  thang: Number(nowParts.find((p) => p.type === 'month')!.value),
  nam: Number(nowParts.find((p) => p.type === 'year')!.value),
  maBoPhan: null,
  maNhanVien: null,
});
const applied = ref<Filter>({ ...draft });
const exporting = ref(false),
  exportError = ref('');
const route = useRoute();
const workflowTabs = [
  { value: 'attendance', label: 'Bảng chấm công tháng', icon: 'pi pi-table' },
  { value: 'check', label: 'Kiểm tra công', icon: 'pi pi-search' },
  { value: 'close', label: 'Chốt công', icon: 'pi pi-lock' },
] as const;
const initialWorkflow = () =>
  route.query.tab === 'check' || route.query.tab === 'close' ? route.query.tab : 'attendance';
const workflow = ref<string | number>(initialWorkflow() === 'close' ? 'check' : initialWorkflow());
const dataView = computed(() => (workflow.value === 'attendance' ? 'summary' : null));
watch(
  () => route.query.tab,
  () => {
    const target = initialWorkflow();
    workflow.value = target === 'close' && !closeReady.value ? 'check' : target;
  },
);
const permission = usePermissionStore();
const toast = useToast();
const canCalculate = computed(() => permission.can('attendance', 'update'));
const employees = ref<Employee[]>([]),
  catalogError = ref(''),
  catalogLoading = ref(false);
const departments = computed(() =>
  [
    ...new Map(
      employees.value
        .filter((e) => e.maBoPhan)
        .map((e) => [e.maBoPhan!, { code: e.maBoPhan!, label: e.tenBoPhan || e.maBoPhan! }]),
    ).values(),
  ].sort((a, b) => a.label.localeCompare(b.label, 'vi')),
);
const employeeOptions = computed(() =>
  employees.value
    .filter((e) => !draft.maBoPhan || e.maBoPhan === draft.maBoPhan)
    .map((e) => ({ ...e, label: e.maNhanVien + ' · ' + fullName(e) })),
);
const monthRows = ref<MonthRow[]>([]),
  loading = ref(false),
  error = ref(''),
  period = ref<AttendancePeriod | null>(null),
  periodOptions = ref<AttendancePeriod[]>([]),
  periodError = ref(''),
  periodLoading = ref(false);
const summaryKey = ref('');
const visibleRows = computed(() =>
  monthRows.value.filter(
    (e) => !applied.value.maNhanVien || e.maNhanVien === applied.value.maNhanVien,
  ),
);
const columnOptions = reactive(columns.map((c) => ({ ...c })));
const visibleColumns = computed(() => columnOptions.filter((c) => c.visible));
const title = computed(
  () => String(applied.value.thang).padStart(2, '0') + '/' + applied.value.nam,
);
const periodPermissions = usePeriodPermissions();
const closing = ref(false);
const closeOpen = ref(false);
const closeAcknowledged = ref(false);
const closeError = ref('');
const filterError = ref('');
const hasUnappliedPeriod = computed(
  () => draft.nam !== applied.value.nam || draft.thang !== applied.value.thang,
);
const canClose = computed(
  () =>
    periodPermissions.canClose.value &&
    !hasUnappliedPeriod.value &&
    !periodLoading.value &&
    period.value?.trangThai === 'O' &&
    period.value.ngayChot == null &&
    closeReady.value,
);
const {
  freshPeriod: checkPeriod,
  result: checkResult,
  readiness: closeReadiness,
  errors: checkErrors,
  readinessError: closeReadinessError,
  loading: checkLoading,
  checking,
  closeReady,
  canRun: canRunCheck,
  refresh: refreshCheck,
  run: runCheck,
} = useMonthlyCheck(
  period,
  workflow,
  () =>
    canCalculate.value &&
    !hasUnappliedPeriod.value &&
    !busy.value &&
    !preparing.value &&
    !closing.value,
);
watch(
  [closeReady, checkLoading, periodLoading, closing],
  ([ready, loadingCheck, loadingPeriod, isClosing]) => {
    if (!ready && workflow.value === 'close' && !isClosing && !loadingCheck && !loadingPeriod) {
      closeOpen.value = false;
      workflow.value = 'check';
    }
  },
);
const formatTimestamp = (value: string | null) =>
  value ? new Date(value).toLocaleString('vi-VN', { timeZone: 'Asia/Bangkok' }) : '—';

const busy = ref(false),
  preparing = ref(false),
  notice = ref('');
const calculationBlock = computed(() => {
  if (!canCalculate.value) return 'Bạn không có quyền chấm công tháng.';
  if (
    hasUnappliedPeriod.value ||
    draft.maNhanVien !== applied.value.maNhanVien ||
    draft.maBoPhan !== applied.value.maBoPhan
  )
    return 'Áp dụng bộ lọc trước khi chấm công.';
  if (periodLoading.value) return 'Đang tải kỳ chấm công…';
  if (!period.value) return 'Cần có kỳ chấm công cho tháng đã chọn.';
  if (period.value.ngayChot != null || ['C', 'L'].includes(period.value.trangThai))
    return 'Kỳ đã chốt hoặc khóa, không thể tính lại.';
  if (period.value.trangThai !== 'O') return 'Chỉ tính công khi kỳ đang mở.';
  if (applied.value.maBoPhan && !applied.value.maNhanVien)
    return 'Chọn một nhân viên hoặc bỏ bộ lọc bộ phận để chấm công toàn kỳ.';
  return '';
});
const reportOpen = ref(false),
  reportLoading = ref(false),
  reportError = ref(''),
  reportRows = ref<DayRow[]>([]),
  reportEmployee = ref<Employee>(),
  reportFilter = ref<Filter>({ ...applied.value }),
  reportElement = ref<HTMLElement>();
const calculationOpen = ref(false),
  plan = ref<PreparedCalculation>(),
  calculationError = ref(''),
  acknowledged = ref(false);
let sequence = 0,
  periodSequence = 0,
  reportSequence = 0,
  disposed = false;
const frames = new Set<HTMLIFrameElement>();
async function loadCatalog() {
  catalogLoading.value = true;
  catalogError.value = '';
  try {
    const rows = await employeeService.list(null);
    if (!disposed)
      employees.value = rows.map((e) => ({
        maNhanVien: e.maNhanVien,
        ho: e.ho as string | null,
        tenDem: e.tenDem as string | null,
        ten: e.ten as string | null,
        hoTen: e.hoTen as string | null,
        maBoPhan: e.maBoPhan as string | null,
        tenBoPhan: e.tenBoPhan as string | null,
      }));
  } catch (e) {
    if (!disposed) catalogError.value = getApiErrorMessage(e);
  } finally {
    if (!disposed) catalogLoading.value = false;
  }
}
async function loadPeriod() {
  const seq = ++periodSequence;
  const selectedId =
    period.value &&
    period.value.nam === applied.value.nam &&
    period.value.thang === applied.value.thang
      ? String(period.value.id)
      : null;
  period.value = null;
  periodOptions.value = [];
  periodError.value = '';
  periodLoading.value = true;
  try {
    const rows = await listPeriods({
      nam: applied.value.nam,
      thang: applied.value.thang,
      trangThai: null,
    });
    if (seq !== periodSequence || disposed) return;
    periodOptions.value = rows;
    period.value =
      rows.find((row) => String(row.id) === selectedId) ?? (rows.length === 1 ? rows[0] : null);
    if (!rows.length) periodError.value = 'Chưa có kỳ chấm công cho tháng này.';
  } catch (e) {
    if (seq === periodSequence && !disposed) periodError.value = getApiErrorMessage(e);
  } finally {
    if (seq === periodSequence && !disposed) periodLoading.value = false;
  }
}
function openClose() {
  if (!canClose.value || busy.value || preparing.value || closing.value) return;
  closeError.value = '';
  closeAcknowledged.value = false;
  closeOpen.value = true;
}
async function confirmClose() {
  const selected = period.value;
  if (
    !selected ||
    !canClose.value ||
    !closeOpen.value ||
    !closeAcknowledged.value ||
    busy.value ||
    preparing.value ||
    closing.value
  )
    return;
  closing.value = true;
  closeError.value = '';
  try {
    closeReadiness.value = await getAttendanceCloseCheck(String(selected.id));
    if (disposed) return;
    if (!canClose.value)
      throw new Error(closeReadiness.value.lyDo || 'Kỳ chưa đủ điều kiện chốt công.');
    const updated = await changePeriodState(selected.id, 'close', 'O');
    if (disposed) return;
    period.value = updated;
    closeOpen.value = false;
    notice.value = 'Đã chốt kỳ chấm công ' + selected.maKy + '.';
    summaryKey.value = '';
  } catch (e) {
    if (disposed) return;
    closeOpen.value = false;
    closeError.value = getApiErrorMessage(e);
    toast.error(e);
    closeReadiness.value = undefined;
    closeAcknowledged.value = false;
    summaryKey.value = '';
    await loadPeriod();
  } finally {
    if (!disposed) closing.value = false;
  }
}
onBeforeRouteLeave(() => !closing.value && !busy.value && !checking.value);
onBeforeRouteUpdate(() => !closing.value && !busy.value && !checking.value);
async function reloadPeriod() {
  const request = loadPeriod();
  if (dataView.value === 'summary') await load();
  await request;
  if (!disposed && !periodLoading.value && dataView.value === 'summary') await load();
}
function selectPeriod(event: Event) {
  if (busy.value || preparing.value || closing.value || checking.value || hasUnappliedPeriod.value)
    return;
  const id = (event.target as HTMLSelectElement).value;
  period.value = periodOptions.value.find((row) => String(row.id) === id) ?? null;
  notice.value = '';
  closeError.value = '';
  if (dataView.value === 'summary') void load();
}
async function load(force = false) {
  const seq = ++sequence;
  const filter = { ...applied.value };
  const active = dataView.value;
  error.value = '';
  if (!active) {
    loading.value = false;
    return;
  }
  const periodId = period.value?.id;
  if (active === 'summary' && periodId === undefined) {
    monthRows.value = [];
    summaryKey.value = '';
    loading.value = false;
    return;
  }
  const cacheKey = JSON.stringify([filter, periodId]);
  if (!force && summaryKey.value === cacheKey) {
    loading.value = false;
    return;
  }
  loading.value = true;
  try {
    const rows = await getMonthlyAttendance(filter, periodId);
    if (seq === sequence && !disposed) {
      monthRows.value = rows;
      summaryKey.value = cacheKey;
    }
  } catch (e) {
    if (seq === sequence && !disposed) {
      error.value = getApiErrorMessage(e);
      monthRows.value = [];
      summaryKey.value = '';
    }
  } finally {
    if (seq === sequence && !disposed) loading.value = false;
  }
}
function apply() {
  if (busy.value || preparing.value || closing.value || checking.value) return;
  filterError.value = '';
  try {
    const closeView = workflow.value !== 'attendance';
    const filter = closeView
      ? { ...applied.value, nam: draft.nam, thang: draft.thang }
      : { ...draft };
    validateFilter(filter);
    if (
      !closeView &&
      filter.maNhanVien &&
      !employeeOptions.value.some((e) => e.maNhanVien === filter.maNhanVien)
    )
      throw new Error('Nhân viên không thuộc bộ phận đã chọn.');
    applied.value = filter;
    closeError.value = '';
    exportError.value = '';
    summaryKey.value = '';
    reportOpen.value = false;
    notice.value = '';
    void reloadPeriod();
  } catch (e) {
    filterError.value = getApiErrorMessage(e);
  }
}
async function exportExcel() {
  if (exporting.value || busy.value || preparing.value) return;
  exporting.value = true;
  exportError.value = '';
  try {
    const { blob, filename } = await exportMonthlyAttendance({ ...applied.value });
    if (disposed) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.append(link);
    try {
      link.click();
    } finally {
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  } catch (e) {
    if (!disposed) exportError.value = getApiErrorMessage(e);
  } finally {
    if (!disposed) exporting.value = false;
  }
}
watch(
  () => draft.maBoPhan,
  () => {
    if (draft.maNhanVien && !employeeOptions.value.some((e) => e.maNhanVien === draft.maNhanVien))
      draft.maNhanVien = null;
  },
);
watch(dataView, () => {
  void load();
});
watch(workflow, () => {
  filterError.value = '';
});
async function openReport(employee: Employee) {
  const seq = ++reportSequence;
  reportEmployee.value = employee;
  reportFilter.value = { ...applied.value, maNhanVien: employee.maNhanVien };
  reportOpen.value = true;
  reportLoading.value = true;
  reportError.value = '';
  reportRows.value = [];
  try {
    const rows = await getDailyAttendance({ ...reportFilter.value });
    if (seq === reportSequence && !disposed) reportRows.value = rows;
  } catch (e) {
    if (seq === reportSequence && !disposed) reportError.value = getApiErrorMessage(e);
  } finally {
    if (seq === reportSequence && !disposed) reportLoading.value = false;
  }
}
watch(reportOpen, (value) => {
  if (!value) ++reportSequence;
});
async function printReport() {
  if (!reportElement.value || reportLoading.value || reportError.value || !reportRows.value.length)
    return;
  const frame = document.createElement('iframe');
  frame.title = 'Bản in phiếu chấm công';
  frame.style.cssText = 'position:fixed;width:1px;height:1px;left:-10000px;top:0;border:0;';
  document.body.append(frame);
  frames.add(frame);
  const doc = frame.contentDocument;
  const win = frame.contentWindow;
  if (!doc || !win) {
    frame.remove();
    frames.delete(frame);
    return;
  }
  doc.open();
  doc.write(
    '<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Phiếu chấm công tháng</title></head><body></body></html>',
  );
  doc.close();
  const style = doc.createElement('style');
  style.textContent = printStyles;
  doc.head.append(style);
  doc.body.append(doc.importNode(reportElement.value, true));
  const remove = () => {
    frame.remove();
    frames.delete(frame);
  };
  win.addEventListener('afterprint', remove, { once: true });
  try {
    await doc.fonts.ready;
    if (disposed) {
      remove();
      return;
    }
    win.focus();
    win.print();
  } catch (e) {
    notice.value = 'Không mở được hộp thoại in: ' + getApiErrorMessage(e);
    remove();
  }
  setTimeout(remove, 60000);
}
async function openCalculation() {
  const selected = period.value;
  if (!selected || calculationBlock.value || busy.value || preparing.value || closing.value) return;
  plan.value = undefined;
  acknowledged.value = false;
  calculationError.value = '';
  calculationOpen.value = true;
  preparing.value = true;
  try {
    const prepared = await prepareCalculation('month', {
      filter: { ...applied.value },
      periodId: selected.id,
    });
    if (!disposed) plan.value = prepared;
  } catch (e) {
    if (!disposed) {
      calculationError.value = getApiErrorMessage(e);
      void reloadPeriod();
    }
  } finally {
    if (!disposed) preparing.value = false;
  }
}
async function calculate() {
  const selected = period.value;
  const prepared = plan.value;
  if (
    !calculationOpen.value ||
    !prepared ||
    !selected ||
    String(selected.id) !== prepared.periodId ||
    calculationBlock.value ||
    closing.value ||
    busy.value ||
    preparing.value ||
    !acknowledged.value
  )
    return;

  busy.value = true;
  try {
    const response = await executeCalculation(prepared);
    if (disposed) return;
    if (response.isResults) toast.success(response.message);
    else toast.error(response.message);
  } catch (e) {
    if (!disposed) toast.error(e);
  } finally {
    if (!disposed) {
      calculationOpen.value = false;
      summaryKey.value = '';
      await load(true);
      await loadPeriod();
      if (!disposed && String(period.value?.id) !== prepared.periodId) await load();
      busy.value = false;
    }
  }
}
onMounted(() => {
  void loadCatalog();
  void reloadPeriod();
});
onBeforeUnmount(() => {
  disposed = true;
  ++sequence;
  ++reportSequence;
  ++periodSequence;
  frames.forEach((f) => f.remove());
});
</script>
<template>
  <section class="monthly-page" :aria-busy="busy || closing">
    <header class="monthly-heading">
      <div>
        <h1>Bảng chấm công tháng</h1>
        <p>
          Tháng {{ title
          }}<template v-if="period">
            · {{ periodStatuses[period.trangThai] || period.trangThai }} ·
            {{ displayDate(period.tuNgay) }} – {{ displayDate(period.denNgay)
            }}<template v-if="period.ngayChot">
              · Chốt: {{ displayDate(period.ngayChot) }}</template
            ></template
          >
        </p>
      </div>
      <div v-if="workflow === 'attendance'" class="monthly-actions">
        <AppButton
          label="Xuất Excel"
          icon="pi pi-file-excel"
          severity="success"
          outlined
          :loading="exporting"
          :disabled="exporting || busy || preparing"
          @click="exportExcel"
        />
        <AppButton
          label="Tổng hợp công tháng"
          icon="pi pi-calculator"
          :disabled="!!calculationBlock || busy || preparing"
          :loading="busy"
          @click="openCalculation"
        />
      </div>
    </header>
    <form
      class="monthly-filters"
      :class="{ 'monthly-period-filters': workflow !== 'attendance' }"
      @submit.prevent="apply"
    >
      <label
        >Tháng<select
          v-model.number="draft.thang"
          :disabled="busy || preparing || closing || checking"
        >
          <option v-for="month in 12" :key="month" :value="month">Tháng {{ month }}</option>
        </select></label
      ><label
        >Năm<input
          v-model.number="draft.nam"
          type="number"
          min="100"
          max="9998"
          required
          :disabled="busy || preparing || closing || checking" /></label
      ><label v-if="workflow === 'attendance'"
        >Bộ phận<select v-model="draft.maBoPhan" :disabled="busy || preparing || catalogLoading">
          <option :value="null">Tất cả bộ phận</option>
          <option v-for="dept in departments" :key="dept.code" :value="dept.code">
            {{ dept.label }}
          </option>
        </select></label
      ><label v-if="workflow === 'attendance'" class="employee-filter"
        >Nhân viên<Select
          v-model="draft.maNhanVien"
          :options="employeeOptions"
          option-label="label"
          option-value="maNhanVien"
          filter
          show-clear
          placeholder="Tất cả / tìm mã hoặc họ tên"
          :disabled="busy || preparing || catalogLoading"
          :loading="catalogLoading"
          aria-label="Chọn nhân viên" /></label
      ><AppButton
        type="submit"
        label="Áp dụng"
        icon="pi pi-filter"
        :disabled="busy || preparing || closing || checking"
      />
    </form>
    <p v-if="filterError" class="monthly-error" role="alert">{{ filterError }}</p>
    <p v-if="workflow === 'attendance' && exportError" class="monthly-error" role="alert">
      {{ exportError }}
    </p>
    <p v-if="workflow === 'attendance' && catalogError" class="monthly-error" role="alert">
      Không tải được danh mục: {{ catalogError }}
      <button type="button" @click="loadCatalog">Thử lại</button>
    </p>
    <div v-if="periodOptions.length > 1" class="monthly-period-choice">
      <label for="monthly-period-selection">Kỳ chấm công</label>
      <select
        id="monthly-period-selection"
        :value="period ? String(period.id) : ''"
        :disabled="busy || preparing || closing || checking || hasUnappliedPeriod"
        @change="selectPeriod"
      >
        <option value="">Chọn kỳ</option>
        <option v-for="option in periodOptions" :key="option.id" :value="String(option.id)">
          {{ option.maKy }} · {{ displayDate(option.tuNgay) }} – {{ displayDate(option.denNgay) }}
        </option>
      </select>
    </div>
    <p v-if="workflow === 'attendance' && calculationBlock" class="monthly-notice" role="status">
      {{ periodError || calculationBlock }}
      <button v-if="periodError" type="button" :disabled="busy || preparing" @click="reloadPeriod">
        Tải lại kỳ
      </button>
    </p>
    <p v-if="notice" class="monthly-notice" role="status">{{ notice }}</p>
    <Tabs v-model:value="workflow" class="monthly-sheet monthly-workflow-tabs" scrollable>
      <TabList aria-label="Nghiệp vụ chấm công tháng">
        <Tab
          v-for="entry in workflowTabs"
          :key="entry.value"
          :value="entry.value"
          :disabled="
            ((busy || preparing) && entry.value !== 'attendance') ||
            (closing && entry.value !== 'close') ||
            (checking && entry.value !== 'check') ||
            (entry.value === 'close' && (!closeReady || hasUnappliedPeriod))
          "
        >
          <i :class="entry.icon" aria-hidden="true" />
          {{ entry.label }}
        </Tab>
      </TabList>
      <TabPanels>
        <TabPanel value="attendance">
          <div v-if="periodLoading || loading" class="monthly-loading" role="status">
            <span v-for="i in 4" :key="i" />
            <p>Đang tải dữ liệu công tháng…</p>
          </div>
          <div v-else-if="error" class="monthly-empty">
            <p class="monthly-error" role="alert">{{ error }}</p>
            <AppButton label="Thử lại" @click="load(true)" />
          </div>
          <section v-else-if="period">
            <div class="monthly-toolbar">
              <div>
                <h2>Bảng tổng hợp tháng {{ title }}</h2>
                <p class="monthly-subtitle">
                  Kỳ {{ period.maKy }} · {{ visibleRows.length }} nhân viên · Nhấn họ tên để xem và
                  in phiếu
                </p>
              </div>
              <details class="monthly-columns">
                <summary>Chọn cột hiển thị</summary>
                <div class="monthly-column-options">
                  <label v-for="column in columnOptions" :key="column.key"
                    ><input v-model="column.visible" type="checkbox" />{{ column.label }}</label
                  >
                </div>
              </details>
            </div>
            <div
              class="monthly-table-scroll monthly-summary-scroll"
              role="region"
              aria-label="Bảng tổng hợp công tháng, cuộn ngang và dọc để xem đầy đủ"
              tabindex="0"
            >
              <table class="monthly-summary">
                <colgroup>
                  <col class="summary-code-col" />
                  <col class="summary-name-col" />
                  <col class="summary-dept-col" />
                  <col
                    v-for="column in visibleColumns"
                    :key="column.key"
                    class="summary-data-col"
                  />
                </colgroup>
                <thead>
                  <tr>
                    <th scope="col">Mã nhân viên</th>
                    <th scope="col">Họ và tên</th>
                    <th scope="col">Bộ phận</th>
                    <th
                      v-for="column in visibleColumns"
                      :key="column.key"
                      scope="col"
                      :class="{ 'monthly-excel-total': column.key === 'tongSoNgayHuongLuong' }"
                    >
                      {{ column.label }}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="row in visibleRows" :key="String(row.id ?? row.maNhanVien)">
                    <td>{{ row.maNhanVien }}</td>
                    <td>
                      <button type="button" class="monthly-name" @click="openReport(row)">
                        {{ fullName(row) }}
                      </button>
                    </td>
                    <td>{{ row.tenBoPhan || row.maBoPhan || '—' }}</td>
                    <td
                      v-for="column in visibleColumns"
                      :key="column.key"
                      :class="{ 'monthly-excel-total': column.key === 'tongSoNgayHuongLuong' }"
                    >
                      {{ numberText(row[column.key], column.hours) }}
                    </td>
                  </tr>
                  <tr v-if="!visibleRows.length" class="monthly-excel-empty">
                    <td :colspan="visibleColumns.length + 3">
                      <div class="monthly-empty">
                        Chưa có kết quả chấm công tháng cho kỳ và bộ lọc đã chọn.
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
          <p v-else class="monthly-empty">Chọn kỳ chấm công để xem kết quả.</p>
        </TabPanel>
        <TabPanel value="check">
          <AttendanceCheckTab
            v-if="workflow === 'check'"
            :period="period"
            :fresh-period="checkPeriod"
            :month="title"
            :result="checkResult"
            :readiness="closeReadiness"
            :readiness-error="closeReadinessError"
            :errors="checkErrors"
            :departments="departments"
            :loading="periodLoading || checkLoading"
            :checking="checking"
            :can-run="canRunCheck"
            :close-ready="closeReady"
            :period-error="periodError"
            @run="runCheck"
            @refresh="period ? refreshCheck(true) : reloadPeriod()"
          />
        </TabPanel>
        <TabPanel value="close">
          <div class="monthly-toolbar">
            <div>
              <h2>Chốt công tháng {{ title }}</h2>
              <p class="monthly-subtitle">Phạm vi: tất cả bộ phận và nhân viên trong kỳ.</p>
            </div>
            <AppButton
              label="Tải lại kỳ"
              icon="pi pi-refresh"
              severity="secondary"
              outlined
              :disabled="periodLoading || closing"
              @click="reloadPeriod"
            />
          </div>
          <div class="monthly-workflow">
            <p v-if="closeError" class="monthly-error" role="alert">{{ closeError }}</p>
            <p v-if="periodLoading" class="monthly-empty" role="status">Đang tải kỳ chấm công…</p>
            <p v-else-if="periodError" class="monthly-error" role="alert">{{ periodError }}</p>
            <p v-else-if="!closeReady" class="monthly-notice" role="status">
              {{
                closeReadiness?.lyDo ||
                closeReadinessError ||
                'Cần kiểm tra công để xác nhận điều kiện chốt kỳ.'
              }}
            </p>
            <template v-else-if="period">
              <dl class="monthly-metrics">
                <div>
                  <dt>Mã kỳ</dt>
                  <dd>{{ period.maKy }}</dd>
                </div>
                <div>
                  <dt>Khoảng ngày</dt>
                  <dd>{{ displayDate(period.tuNgay) }} – {{ displayDate(period.denNgay) }}</dd>
                </div>
                <div>
                  <dt>Trạng thái</dt>
                  <dd><PeriodStatusTag :status="period.trangThai" /></dd>
                </div>
                <div v-if="period.ngayChot">
                  <dt>Đã chốt lúc</dt>
                  <dd>{{ formatTimestamp(period.ngayChot) }}</dd>
                </div>
                <div v-if="period.nguoiChot">
                  <dt>Người chốt</dt>
                  <dd>{{ period.nguoiChot }}</dd>
                </div>
              </dl>
              <div class="monthly-close-actions">
                <p v-if="period.trangThai === 'C' || period.trangThai === 'L'" role="status">
                  Kỳ này đã hoàn tất chốt công.
                </p>
                <p v-else-if="period.trangThai !== 'O'" role="status">
                  Chỉ có thể chốt khi kỳ đang mở.
                </p>
                <p v-else-if="!periodPermissions.canClose.value" role="status">
                  Bạn không có quyền chốt kỳ chấm công.
                </p>
                <p v-else-if="hasUnappliedPeriod" role="status">
                  Áp dụng tháng và năm đã chọn trước khi chốt công.
                </p>
                <template v-else>
                  <p>
                    Hãy kiểm tra dữ liệu công trước khi chốt. Sau khi chốt, kỳ không còn mở để tính
                    lại công.
                  </p>
                  <AppButton
                    label="Chốt kỳ chấm công"
                    icon="pi pi-lock"
                    :disabled="busy || preparing || closing || checking"
                    @click="openClose"
                  />
                </template>
              </div>
            </template>
            <p v-else class="monthly-empty">Chọn kỳ chấm công để xem trạng thái.</p>
          </div>
        </TabPanel>
      </TabPanels>
    </Tabs>
    <Dialog
      v-model:visible="closeOpen"
      header="Xác nhận chốt kỳ chấm công"
      modal
      :draggable="false"
      :closable="!closing"
      :close-on-escape="!closing"
      :style="{ width: 'min(510px, calc(100vw - 28px))' }"
    >
      <p v-if="period">
        Bạn sắp chốt kỳ <strong>{{ period.maKy }}</strong> ({{ displayDate(period.tuNgay) }} –
        {{ displayDate(period.denNgay) }}) cho tất cả bộ phận và nhân viên.
      </p>
      <label
        ><input v-model="closeAcknowledged" type="checkbox" :disabled="closing" /> Tôi xác nhận chốt
        công cho toàn kỳ.</label
      >
      <template #footer>
        <AppButton
          label="Hủy"
          severity="secondary"
          outlined
          :disabled="closing"
          @click="closeOpen = false"
        />
        <AppButton
          label="Xác nhận chốt công"
          icon="pi pi-lock"
          :loading="closing"
          :disabled="!canClose || !closeAcknowledged || closing"
          @click="confirmClose"
        />
      </template>
    </Dialog>
    <Dialog
      v-model:visible="reportOpen"
      modal
      header="Phiếu chấm công tháng"
      :style="{ width: '1080px', maxWidth: '96vw' }"
      ><div v-if="reportLoading" class="monthly-empty" role="status">Đang tải phiếu chấm công…</div>
      <p v-else-if="reportError" class="monthly-error" role="alert">
        {{ reportError }}
      </p>
      <div v-else ref="reportElement" class="monthly-report">
        <h2>
          PHIẾU CHẤM CÔNG THÁNG
          {{ String(reportFilter.thang).padStart(2, '0') }}/{{ reportFilter.nam }}
        </h2>
        <p>
          <strong>{{ fullName(reportEmployee) }}</strong> · {{ reportEmployee?.maNhanVien }} ·
          {{ reportEmployee?.tenBoPhan || reportEmployee?.maBoPhan || '—' }}
        </p>
        <p>
          Kỳ công: {{ displayDate(reportRows[0]?.tuNgay) }} –
          {{ displayDate(reportRows[0]?.denNgay) }}
        </p>
        <p v-if="!reportRows.length">Chưa có dữ liệu chấm công.</p>
        <AttendanceCalendar
          :rows="reportRows"
          :year="reportFilter.nam"
          :month="reportFilter.thang"
          readonly
        />
      </div>
      <template #footer
        ><AppButton
          label="Đóng"
          severity="secondary"
          outlined
          @click="reportOpen = false" /><AppButton
          label="In phiếu"
          icon="pi pi-print"
          :disabled="reportLoading || !!reportError || !reportRows.length"
          @click="printReport" /></template
    ></Dialog>
    <Dialog
      v-model:visible="calculationOpen"
      modal
      header="Xác nhận chấm công tháng"
      :draggable="false"
      :closable="!busy && !preparing"
      :close-on-escape="!busy && !preparing"
      :style="{ width: 'min(520px, 96vw)' }"
    >
      <p v-if="preparing" role="status">Đang kiểm tra kỳ chấm công…</p>
      <p v-if="calculationError" class="monthly-error" role="alert">{{ calculationError }}</p>
      <template v-if="plan">
        <ul>
          <li v-for="line in plan.scope" :key="line">{{ line }}</li>
        </ul>
        <p class="monthly-subtitle">Tổng hợp số liệu tháng từ công ngày của kỳ đã chọn.</p>
        <label>
          <input v-model="acknowledged" type="checkbox" :disabled="busy" />
          Tôi xác nhận phạm vi tính công.
        </label>
      </template>
      <template #footer>
        <AppButton
          label="Hủy"
          severity="secondary"
          outlined
          :disabled="busy || preparing"
          @click="calculationOpen = false"
        />
        <AppButton
          label="Xác nhận chấm công"
          icon="pi pi-calculator"
          :loading="busy"
          :disabled="!plan || !acknowledged || preparing || busy || !!calculationBlock"
          @click="calculate"
        />
      </template>
    </Dialog>
  </section>
</template>
