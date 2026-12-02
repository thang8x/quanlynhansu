<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import Dialog from 'primevue/dialog';
import Drawer from 'primevue/drawer';
import Paginator from 'primevue/paginator';
import AppButton from '@/components/common/AppButton.vue';
import { useAuth } from '@/composables/useAuth';
import { usePermission } from '@/composables/usePermission';
import { listPeriods } from '@/modules/attendance-periods/period.service';
import {
  periodStatuses,
  type PeriodStatus,
  type AttendancePeriod,
} from '@/modules/attendance-periods/period.types';
import { runAttendanceCalculation } from '@/services/modules/attendance-calculation.service';
import {
  listDailyAttendance,
  listAttendanceHolidays,
  updateAttendanceLogs,
  type AttendanceDayRow,
  type DailyAttendanceFilter,
} from '@/modules/daily-attendance/daily-attendance.service';
import {
  getScheduleDepartments,
  getDepartmentShifts,
  type ScheduleDepartment,
} from '@/services/modules/schedule-shift.service';
import {
  buildDailyPivot,
  loadPivotRecords,
  pivotDays,
  pivotSymbol,
  pivotSymbols,
  shiftCode,
  shiftFamily,
  shiftLabels,
  workType,
  hasAttendanceLog,
} from '@/modules/daily-attendance/daily-pivot';
import LeaveRequestForm from '@/modules/leave-requests/LeaveRequestForm.vue';
import { scheduleDate } from '@/utils/schedule-date';
import { statuses } from '@/modules/monthly-attendance/monthly.utils';
import { getApiErrorMessage } from '@/utils/error-message';

const auth = useAuth();
const permission = usePermission();
const route = useRoute();
const canRead = computed(
  () => (auth.role === 'Admin' || auth.role === 'HR Staff') && permission.can('attendance'),
);
const canCalculate = computed(() => canRead.value && permission.can('attendance', 'edit'));
const pageSize = ref(20);
const month = ref(businessDate().slice(0, 7));
const appliedMonth = ref(month.value);

const filters = reactive<DailyAttendanceFilter>({
  periodId: '',
  fromDate: '',
  toDate: '',
  department: '',
  status: '',
});
const applied = ref<DailyAttendanceFilter>();
const periods = ref<AttendancePeriod[]>([]);
const departments = ref<ScheduleDepartment[]>([]);
const periodsLoading = ref(false);
const periodError = ref('');
const rows = ref<AttendanceDayRow[]>([]);
const page = ref(1);
const holidays = ref<Awaited<ReturnType<typeof listAttendanceHolidays>>>([]);
const holidayError = ref('');
const recordedHolidays = computed(
  () =>
    new Set(
      rows.value
        .filter((row) => row.ngayLe && row.ngayChamCong)
        .map((row) => row.ngayChamCong?.slice(0, 10)),
    ),
);
const days = computed(() =>
  pivotDays(appliedMonth.value).map((day) => ({
    ...day,
    holiday:
      holidays.value.find(
        (item) => day.date >= scheduleDate(item.tuNgay) && day.date <= scheduleDate(item.denNgay),
      )?.tenNgayLe || (recordedHolidays.value.has(day.date) ? 'Ngày lễ' : ''),
  })),
);
const employees = computed(() => buildDailyPivot(rows.value, days.value));
const visibleEmployees = computed(() =>
  employees.value
    .slice((page.value - 1) * pageSize.value, page.value * pageSize.value)
    .map((employee) => ({
      ...employee,
      days: days.value.map((day) => {
        const records = employee.cells.get(day.date);
        const withinScope =
          applied.value && day.date >= applied.value.fromDate && day.date <= applied.value.toDate;
        const deriveOff = withinScope && !applied.value?.status;
        const holiday = Boolean(day.holiday || records?.some((row) => row.ngayLe));
        const codes = [
          ...new Set(records?.map((row) => shiftFamily(shiftCode(row))).filter(Boolean)),
        ];
        const symbol = pivotSymbol(
          records,
          day.weekend,
          holiday,
          deriveOff ? employee.person : undefined,
        );
        const normalShifts = new Set(
          records
            ?.filter((row) => row.trangThaiCong === 'NORMAL')
            .map(shiftCode)
            .filter(Boolean),
        );
        const label = symbol === '1' && normalShifts.size ? [...normalShifts].join('/') : symbol;
        return {
          ...day,
          records,
          holiday,
          shift: codes.length === 1 ? codes[0] : '',
          symbol,
          label,
          normalShifts: symbol === '1' ? [...normalShifts] : [],
        };
      }),
    })),
);
const loading = ref(false);
const listError = ref('');
const filterError = ref('');
let listRequest: AbortController | undefined;
let disposed = false;

const calculateOpen = ref(false);
const calculationKind = ref<'day' | 'batch'>('day');
const calculationPeriodId = ref('');
const today = ref(businessDate());
const running = ref(false);
const calculationResult = ref<{
  success: boolean;
  scope: string;
  message: string;
  code?: number;
}>();

const detailOpen = ref(false);
const detailRows = ref<AttendanceDayRow[]>([]);
const detailIndex = ref(0);
const detail = computed(() => detailRows.value[detailIndex.value]);
const workTypeLabel = computed(
  () => ({ '1': 'Hành chính', C: 'Làm việc theo ca' })[workType(detail.value)] || '—',
);
const leaveTypeName = ref('');
watch(detail, async (row, _, onCleanup) => {
  leaveTypeName.value = '';
  if (!row?.maLoaiNghiPhep) return;
  let current = true;
  onCleanup(() => {
    current = false;
  });
  try {
    const shifts = await getDepartmentShifts(
      row.maBoPhan,
      workType(row) === '1' ? 'ADMINISTRATIVE' : 'ROTATING',
    );
    if (current)
      leaveTypeName.value =
        shifts.find((shift) => shift.workType === '0' && shift.id === row.maLoaiNghiPhep)?.name ||
        '';
  } catch {
    // The attendance record still confirms that leave was recorded.
  }
});
const adjustmentOpen = ref(false);
const leaveOpen = ref(false);
const leaveBusy = ref(false);
const savingAdjustment = ref(false);
const adjustmentError = ref('');
const adjustment = reactive({ start: '', end: '' });
const missingLogs = computed(() =>
  Boolean(
    detail.value?.bangPhanCaId && (!detail.value.ngayGioVaoThucTe || !detail.value.ngayGioRaThucTe),
  ),
);
const unassignedLogs = computed(() =>
  Boolean(detail.value && !detail.value.bangPhanCaId && hasAttendanceLog(detail.value)),
);
function openAdjustment() {
  const row = detail.value;
  if (!row || row.locked || !missingLogs.value || !canCalculate.value) return;
  adjustment.start = row.ngayGioVaoThucTe?.slice(0, 19) || '';
  adjustment.end = row.ngayGioRaThucTe?.slice(0, 19) || '';
  adjustmentError.value = '';
  adjustmentOpen.value = true;
}
async function saveAdjustment() {
  const row = detail.value;
  if (!row || row.locked || !missingLogs.value || !canCalculate.value || savingAdjustment.value)
    return;
  const withSeconds = (value: string) => (value.length === 16 ? value + ':00' : value);
  const start = withSeconds(adjustment.start);
  const end = withSeconds(adjustment.end);
  if (!Number.isFinite(Date.parse(start)) || !Number.isFinite(Date.parse(end)) || start >= end) {
    adjustmentError.value = 'Nhập giờ vào và giờ ra hợp lệ. Giờ ra phải sau giờ vào.';
    return;
  }
  savingAdjustment.value = true;
  adjustmentError.value = '';
  try {
    await updateAttendanceLogs(row.id, start, end);
    adjustmentOpen.value = false;
    closeDetail();
    await loadRows();
  } catch (error) {
    adjustmentError.value = getApiErrorMessage(error);
  } finally {
    savingAdjustment.value = false;
  }
}
const personName = (row: AttendanceDayRow) =>
  [row.ho, row.tenDem, row.ten].filter(Boolean).join(' ') || 'Chưa rõ họ tên';
const legend = [
  { symbol: '1', label: 'Log bình thường, thiếu ký hiệu ca' },
  { symbol: '?', label: 'Cần kiểm tra' },
  { symbol: '0', label: 'Ngày nghỉ' },
  { symbol: '+', label: 'Log ngày nghỉ' },
  { symbol: 'OFF', label: 'Nghỉ lễ / cuối tuần' },
  { symbol: 'PH', label: 'Nghỉ phép ngày lễ' },
  { symbol: '0.5', label: 'Nửa ca' },
] as const;
const symbolClass = (symbol: keyof typeof pivotSymbols) =>
  ({
    '1': 'normal',
    '?': 'check',
    '0': 'leave',
    '+': 'overtime',
    OFF: 'leave',
    PH: 'leave',
    '0.5': 'half',
  })[symbol];

const departmentNames = computed(
  () => new Map(departments.value.map(({ code, name }) => [code, name])),
);
const selectedFilterPeriod = computed(() =>
  periods.value.find((period) => String(period.id) === filters.periodId),
);
const calculationPeriods = computed(() =>
  periods.value.filter(
    (period) =>
      (period.trangThai === 'O' || period.trangThai === 'R') &&
      (calculationKind.value === 'batch' || containsDate(period, today.value)),
  ),
);
const calculationPeriod = computed(() =>
  calculationPeriods.value.find((period) => String(period.id) === calculationPeriodId.value),
);
function statusLabel(code: string | null) {
  return code ? statuses[code]?.label || code : '—';
}
const listingScope = computed(() => {
  const filter = applied.value;
  if (!filter) return '';
  const period = periods.value.find((item) => String(item.id) === filter.periodId);
  const dates =
    filter.fromDate && filter.toDate
      ? filter.fromDate === filter.toDate
        ? dateText(filter.fromDate)
        : dateText(filter.fromDate) + ' – ' + dateText(filter.toDate)
      : filter.fromDate
        ? 'Từ ' + dateText(filter.fromDate)
        : filter.toDate
          ? 'Đến ' + dateText(filter.toDate)
          : '';
  return [
    period ? periodName(period) : filter.periodId || 'Tất cả kỳ',
    dates,
    filter.department ? departmentName(filter.department) : '',
    filter.status ? statusLabel(filter.status) : '',
  ]
    .filter(Boolean)
    .join(' · ');
});

function businessDate() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Bangkok',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  return ['year', 'month', 'day']
    .map((kind) => parts.find((part) => part.type === kind)?.value)
    .join('-');
}

function dateText(value: string | null) {
  return value ? value.slice(0, 10).split('-').reverse().join('/') : '—';
}

function timeText(value: string | null, day: string | null) {
  if (!value) return '—';
  const time = value.slice(11, 16);
  return value.slice(0, 10) === day?.slice(0, 10) ? time : dateText(value) + ' ' + time;
}

function containsDate(period: AttendancePeriod, date: string) {
  return period.tuNgay.slice(0, 10) <= date && date <= period.denNgay.slice(0, 10);
}

function periodName(period: AttendancePeriod) {
  return period.maKy || String(period.thang).padStart(2, '0') + '/' + period.nam;
}

function periodOption(period: AttendancePeriod) {
  return periodName(period) + ' · ' + dateText(period.tuNgay) + ' – ' + dateText(period.denNgay);
}

function departmentName(code: string | null) {
  return code ? departmentNames.value.get(code) || code : '—';
}

async function loadRows() {
  if (!applied.value || disposed) return;
  const filter = applied.value;
  listRequest?.abort();
  const controller = new AbortController();
  listRequest = controller;
  loading.value = true;
  listError.value = '';
  holidayError.value = '';
  holidays.value = [];
  const year = Number(appliedMonth.value.slice(0, 4));
  const holidayRequest = listAttendanceHolidays(year, controller.signal)
    .then((result) => {
      if (!controller.signal.aborted) holidays.value = result;
    })
    .catch((error) => {
      if (!controller.signal.aborted) holidayError.value = getApiErrorMessage(error);
    });
  try {
    const result = await loadPivotRecords(listDailyAttendance, filter, controller.signal);
    await holidayRequest;
    if (controller.signal.aborted) return;
    rows.value = result;
    page.value = 1;
  } catch (error) {
    if (!controller.signal.aborted) listError.value = getApiErrorMessage(error);
  } finally {
    if (!controller.signal.aborted) loading.value = false;
  }
}

function applyFilters() {
  filterError.value = '';
  if (filters.fromDate && filters.toDate && filters.toDate < filters.fromDate) {
    filterError.value = 'Đến ngày phải từ ngày bắt đầu trở đi.';
    return;
  }
  const selected = selectedFilterPeriod.value;
  if (
    selected &&
    [filters.fromDate, filters.toDate].some((date) => date && !containsDate(selected, date))
  ) {
    filterError.value = 'Khoảng ngày chấm công nằm ngoài kỳ đã chọn.';
    return;
  }
  const monthDays = /^\d{4}-(0[1-9]|1[0-2])$/.test(month.value) ? pivotDays(month.value) : [];
  if (!monthDays.length) {
    filterError.value = 'Chọn tháng hiển thị hợp lệ.';
    return;
  }
  const firstDay = monthDays[0].date;
  const lastDay = monthDays[monthDays.length - 1].date;
  const fromDate = filters.fromDate || firstDay;
  const toDate = filters.toDate || lastDay;
  if (fromDate < firstDay || fromDate > lastDay || toDate < firstDay || toDate > lastDay) {
    filterError.value = 'Từ ngày và đến ngày phải nằm trong tháng hiển thị.';
    return;
  }
  if (
    selected &&
    (fromDate > selected.denNgay.slice(0, 10) || toDate < selected.tuNgay.slice(0, 10))
  ) {
    filterError.value = 'Kỳ đã chọn không có ngày nào trong tháng hiển thị.';
    return;
  }
  const periodStart = selected?.tuNgay.slice(0, 10);
  const periodEnd = selected?.denNgay.slice(0, 10);
  appliedMonth.value = month.value;
  applied.value = {
    ...filters,
    fromDate: periodStart && fromDate < periodStart ? periodStart : fromDate,
    toDate: periodEnd && toDate > periodEnd ? periodEnd : toDate,
  };
  rows.value = [];
  page.value = 1;
  void loadRows();
}

async function loadPeriods() {
  periodsLoading.value = true;
  periodError.value = '';
  try {
    const items = await listPeriods({ nam: null, thang: null, trangThai: null });
    if (!disposed) periods.value = items;
  } catch (error) {
    if (!disposed) periodError.value = getApiErrorMessage(error);
  } finally {
    if (!disposed) periodsLoading.value = false;
  }
}

onMounted(async () => {
  if (!canRead.value) return;
  void getScheduleDepartments()
    .then((items) => {
      if (!disposed) departments.value = items;
    })
    .catch(() => {
      // The table can still display department codes.
    });
  await loadPeriods();
  if (disposed || applied.value) return;
  const queryDate = route.query.date;
  const requested =
    typeof queryDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(queryDate) ? queryDate : '';
  const matches = requested
    ? periods.value.filter((period) => containsDate(period, requested))
    : [];
  const selected = matches.length === 1 ? matches[0] : undefined;
  filters.periodId = selected ? String(selected.id) : '';
  if (requested) month.value = requested.slice(0, 7);
  filters.fromDate = requested;
  filters.toDate = requested;
  applyFilters();
});

function changeFilterPeriod() {
  const period = selectedFilterPeriod.value;
  if (!period) return;
  const firstMonth = period.tuNgay.slice(0, 7);
  const lastMonth = period.denNgay.slice(0, 7);
  if (month.value < firstMonth || month.value > lastMonth) month.value = firstMonth;
  if (filters.fromDate && !containsDate(period, filters.fromDate)) filters.fromDate = '';
  if (filters.toDate && !containsDate(period, filters.toDate)) filters.toDate = '';
}

function chooseCalculationKind(kind: 'day' | 'batch') {
  calculationKind.value = kind;
  const viewed = calculationPeriods.value.find(
    (period) => String(period.id) === applied.value?.periodId,
  );
  const selected =
    viewed ?? (calculationPeriods.value.length === 1 ? calculationPeriods.value[0] : undefined);
  calculationPeriodId.value = selected ? String(selected.id) : '';
}

function openCalculation() {
  today.value = businessDate();
  chooseCalculationKind('day');
  calculateOpen.value = true;
}

async function calculate() {
  const period = calculationPeriod.value;
  if (!canCalculate.value || !period || running.value) return;
  const id = String(period.id);
  const target =
    calculationKind.value === 'day'
      ? { kind: 'day' as const, date: today.value }
      : { kind: 'batch' as const };
  const scope = target.kind === 'day' ? dateText(target.date) : periodName(period);
  running.value = true;
  calculationResult.value = undefined;
  try {
    const result = await runAttendanceCalculation(id, target);
    if (disposed) return;
    calculationResult.value = {
      success: result.isResults,
      scope,
      message: result.isResults ? result.message : getApiErrorMessage(result.message),
      code: result.data?.result,
    };
  } catch (error) {
    if (disposed) return;
    calculationResult.value = { success: false, scope, message: getApiErrorMessage(error) };
  } finally {
    if (!disposed) {
      running.value = false;
      calculateOpen.value = false;
      // A batch can commit some dates before reporting an error.
      const date = target.kind === 'day' ? target.date : '';
      Object.assign(filters, {
        periodId: id,
        fromDate: date,
        toDate: date,
        department: '',
        status: '',
      });
      month.value = date ? date.slice(0, 7) : period.tuNgay.slice(0, 7);
      applyFilters();
    }
  }
}

function openDetail(records: AttendanceDayRow[]) {
  if (!records.length) return;
  detailRows.value = records;
  detailIndex.value = 0;
  detailOpen.value = true;
}
function closeDetail() {
  detailOpen.value = false;
  detailRows.value = [];
}

onBeforeUnmount(() => {
  disposed = true;
  listRequest?.abort();
});
</script>

<template>
  <section class="daily-attendance" aria-labelledby="daily-attendance-heading">
    <header class="daily-heading">
      <h1 id="daily-attendance-heading">Bảng chấm công ngày</h1>
      <AppButton
        v-if="canCalculate"
        label="Chấm công ngày"
        icon="pi pi-calculator"
        :loading="running"
        :disabled="periodsLoading || running"
        @click="openCalculation"
      />
    </header>
    <p v-if="!canRead" class="daily-notice" role="status">
      Quyền xem bảng chấm công ngày dành cho Admin và HR Staff.
    </p>
    <template v-else>
      <p v-if="periodError" class="daily-notice daily-error" role="alert">
        Không thể tải danh sách kỳ. {{ periodError }}
        <AppButton label="Tải lại kỳ" text :disabled="periodsLoading" @click="loadPeriods" />
      </p>
      <form class="daily-filters" @submit.prevent="applyFilters">
        <label>
          <span>Tháng hiển thị</span>
          <input
            v-model="month"
            type="month"
            required
            @change="
              filters.fromDate = '';
              filters.toDate = '';
            "
          />
        </label>
        <label>
          <span>Kỳ công</span>
          <select
            v-model="filters.periodId"
            :disabled="periodsLoading"
            @change="changeFilterPeriod"
          >
            <option value="">Tất cả kỳ</option>
            <option v-for="period in periods" :key="period.id" :value="String(period.id)">
              {{ periodOption(period) }}
            </option>
          </select>
        </label>
        <label><span>Từ ngày</span><input v-model="filters.fromDate" type="date" /></label>
        <label><span>Đến ngày</span><input v-model="filters.toDate" type="date" /></label>
        <label>
          <span>Bộ phận</span>
          <select v-model="filters.department">
            <option value="">Tất cả bộ phận</option>
            <option
              v-for="department in departments"
              :key="department.code"
              :value="department.code"
            >
              {{ department.name }}
            </option>
          </select>
        </label>
        <label>
          <span>Trạng thái công</span>
          <select v-model="filters.status">
            <option value="">Tất cả trạng thái</option>
            <option v-for="(status, code) in statuses" :key="code" :value="code">
              {{ status.label }}
            </option>
          </select>
        </label>
        <AppButton type="submit" label="Xem dữ liệu" icon="pi pi-filter" outlined />
      </form>
      <p v-if="filterError" class="daily-notice daily-error" role="alert">
        {{ filterError }}
      </p>

      <div
        v-if="calculationResult"
        class="daily-notice"
        :class="calculationResult.success ? 'daily-success' : 'daily-error'"
        :role="calculationResult.success ? 'status' : 'alert'"
      >
        <strong>{{ calculationResult.scope }}</strong>
        <span>{{ calculationResult.message }}</span>
        <small v-if="calculationResult.code !== undefined"
          >Mã kết quả {{ calculationResult.code }}</small
        >
      </div>

      <section
        class="daily-results"
        aria-label="Kết quả chấm công ngày"
        :aria-busy="loading || running"
      >
        <header class="daily-heading daily-results-header">
          <div>
            <h2>Kết quả chấm công</h2>
            <p v-if="listingScope">
              {{ listingScope }}
              <template v-if="!loading && !listError">
                · {{ employees.length.toLocaleString('vi-VN') }} nhân viên ·
                {{ rows.length.toLocaleString('vi-VN') }} bản ghi</template
              >
            </p>
          </div>
          <AppButton
            v-if="applied"
            label="Tải lại"
            icon="pi pi-refresh"
            text
            :disabled="loading || running"
            @click="loadRows()"
          />
        </header>
        <div class="daily-legend" aria-label="Chú thích ký hiệu công">
          <span v-for="item in legend" :key="item.symbol">
            <strong class="daily-symbol" :class="symbolClass(item.symbol)">{{
              item.symbol
            }}</strong>
            {{ item.label }}
          </span>
          <span><strong class="daily-no-data">—</strong> Chưa có dữ liệu</span>
          <span><i class="daily-weekend-swatch" aria-hidden="true" /> Thứ Bảy / Chủ Nhật</span>
          <span><i class="daily-holiday-swatch" aria-hidden="true" /> Ngày lễ</span>
          <span v-for="(label, code) in shiftLabels" :key="code">
            <i class="daily-shift-dot" :data-shift="code" aria-hidden="true" /> {{ code }} ·
            {{ label }}
          </span>
        </div>
        <p v-if="holidayError" class="daily-state" role="status">
          Không tải được lịch nghỉ lễ. {{ holidayError }}
        </p>
        <p v-if="loading || (periodsLoading && !applied)" class="daily-state" role="status">
          Đang tải bảng chấm công…
        </p>
        <p v-else-if="listError" class="daily-notice daily-error" role="alert">
          {{ listError }}
        </p>
        <p v-else-if="!rows.length" class="daily-state">Chưa có bản ghi cho phạm vi đã chọn.</p>
        <div v-else>
          <div
            class="daily-table-scroll"
            role="region"
            aria-label="Bảng công theo ngày trong tháng, cuộn để xem đầy đủ"
            tabindex="0"
          >
            <table class="daily-table">
              <thead>
                <tr>
                  <th scope="col" class="daily-person">Thông tin nhân viên</th>
                  <th
                    v-for="day in days"
                    :key="day.date"
                    scope="col"
                    :class="{ 'daily-weekend': day.weekend, 'daily-holiday': day.holiday }"
                  >
                    <time :datetime="day.date">{{ day.day }}</time>
                    <small :title="day.holiday || undefined">{{
                      day.holiday ? 'Lễ' : day.weekday
                    }}</small>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="employee in visibleEmployees" :key="employee.key">
                  <th scope="row" class="daily-person">
                    <strong>{{ personName(employee.person) }}</strong>
                    <small
                      >{{ employee.person.maNhanVien || '—' }} ·
                      {{
                        employee.person.tenBoPhan || departmentName(employee.person.maBoPhan)
                      }}</small
                    >
                  </th>
                  <td
                    v-for="day in employee.days"
                    :key="day.date"
                    :class="{ 'daily-weekend': day.weekend, 'daily-holiday': day.holiday }"
                  >
                    <button
                      v-if="day.symbol && day.records"
                      type="button"
                      class="daily-symbol daily-cell-button"
                      :class="symbolClass(day.symbol)"
                      :data-shift="day.shift"
                      :style="{
                        borderBottom: day.shift ? '3px solid var(--shift-color)' : undefined,
                      }"
                      :aria-label="
                        personName(employee.person) +
                        ' · ' +
                        dateText(day.date) +
                        ' · ' +
                        pivotSymbols[day.symbol] +
                        (day.label !== day.symbol ? ' · ' + day.label : '')
                      "
                      :title="day.label + ' · ' + pivotSymbols[day.symbol]"
                      @click="openDetail(day.records)"
                    >
                      <template v-if="day.normalShifts.length">
                        <span
                          v-for="(code, index) in day.normalShifts"
                          :key="code"
                          class="daily-shift-code"
                          :data-shift="shiftFamily(code)"
                          >{{ index ? '/' : '' }}{{ code }}</span
                        >
                      </template>
                      <template v-else>{{ day.label }}</template>
                    </button>
                    <strong
                      v-else-if="day.symbol"
                      class="daily-symbol"
                      :class="symbolClass(day.symbol)"
                      >{{ day.symbol }}</strong
                    >
                    <span v-else class="daily-no-data" aria-label="Chưa có dữ liệu">—</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <Paginator
            v-if="employees.length > 20"
            :first="(page - 1) * pageSize"
            :rows="pageSize"
            :rows-per-page-options="[20, 50, 100]"
            :total-records="employees.length"
            template="PrevPageLink CurrentPageReport NextPageLink RowsPerPageDropdown"
            current-page-report-template="{first}–{last} / {totalRecords} nhân viên"
            @page="
              pageSize = $event.rows;
              page = $event.page + 1;
            "
          />
        </div>
      </section>
    </template>

    <Dialog
      v-model:visible="calculateOpen"
      header="Xác nhận chấm công"
      modal
      :draggable="false"
      :closable="!running"
      :close-on-escape="!running"
      :style="{ width: 'min(580px, calc(100vw - 28px))' }"
    >
      <form class="daily-dialog" @submit.prevent="calculate">
        <fieldset>
          <legend>Phạm vi chấm công</legend>
          <label class="daily-choice" :class="{ selected: calculationKind === 'day' }">
            <input
              type="radio"
              name="calculation-kind"
              :checked="calculationKind === 'day'"
              :disabled="running"
              @change="chooseCalculationKind('day')"
            />
            <span
              ><strong>Ngày hiện tại</strong
              ><small>{{ dateText(today) }} · Toàn bộ nhân viên</small></span
            >
          </label>
          <label class="daily-choice" :class="{ selected: calculationKind === 'batch' }">
            <input
              type="radio"
              name="calculation-kind"
              :checked="calculationKind === 'batch'"
              :disabled="running"
              @change="chooseCalculationKind('batch')"
            />
            <span
              ><strong>Theo kỳ (tháng)</strong
              ><small>Tất cả ngày và bộ phận trong kỳ được chọn</small></span
            >
          </label>
        </fieldset>
        <label>
          <span>Kỳ chấm công</span>
          <select v-model="calculationPeriodId" :disabled="running || !calculationPeriods.length">
            <option value="">Chọn kỳ chấm công</option>
            <option
              v-for="period in calculationPeriods"
              :key="period.id"
              :value="String(period.id)"
            >
              {{ periodOption(period) }} · {{ periodStatuses[period.trangThai] }}
            </option>
          </select>
        </label>
        <p v-if="!calculationPeriods.length" role="status">
          {{
            calculationKind === 'day'
              ? 'Không có kỳ khả dụng cho ngày hiện tại.'
              : 'Không có kỳ khả dụng để chấm công.'
          }}
        </p>
        <div class="daily-dialog-actions">
          <AppButton
            type="button"
            label="Hủy"
            severity="secondary"
            outlined
            :disabled="running"
            @click="calculateOpen = false"
          />
          <AppButton
            type="submit"
            label="Xác nhận chấm công"
            icon="pi pi-check"
            :loading="running"
            :disabled="!calculationPeriod || running"
          />
        </div>
      </form>
    </Dialog>

    <Drawer
      :visible="detailOpen"
      position="right"
      header="Chi tiết chấm công ngày"
      :style="{ width: 'min(660px, 100vw)' }"
      @update:visible="closeDetail"
    >
      <section v-if="detail" class="daily-dialog">
        <div>
          <h2>{{ personName(detail) }}</h2>
          <p>{{ dateText(detail.ngayChamCong) }} · {{ detail.tenBoPhan || 'Chưa rõ bộ phận' }}</p>
        </div>
        <label v-if="detailRows.length > 1">
          Bản ghi trong ngày
          <select v-model.number="detailIndex">
            <option v-for="(record, index) in detailRows" :key="record.id" :value="index">
              {{ index + 1 }} ·
              {{
                [
                  record.tenCa || shiftLabels[shiftFamily(shiftCode(record))],
                  statuses[record.trangThaiCong || '']?.label,
                ]
                  .filter(Boolean)
                  .join(' · ')
              }}
            </option>
          </select>
        </label>
        <dl class="daily-detail-fields">
          <div>
            <dt>Bộ phận</dt>
            <dd>
              {{ detail.tenBoPhan || departmentNames.get(detail.maBoPhan || '') || '—' }}
            </dd>
          </div>
          <div>
            <dt>Chức vụ</dt>
            <dd>
              {{ detail.tenChucVu || '—' }}
            </dd>
          </div>
          <div>
            <dt>Ca làm việc</dt>
            <dd>
              {{ detail.tenCa || shiftLabels[shiftFamily(shiftCode(detail))] || '—' }}
            </dd>
          </div>
          <div>
            <dt>Loại hình làm việc</dt>
            <dd>{{ workTypeLabel }}</dd>
          </div>
          <div>
            <dt>Giờ theo ca</dt>
            <dd>{{ detail.gioBatDau ?? '—' }} – {{ detail.gioKetThuc ?? '—' }}</dd>
          </div>
          <div>
            <dt>Giờ vào thực tế</dt>
            <dd>{{ timeText(detail.ngayGioVaoThucTe, detail.ngayChamCong) }}</dd>
          </div>
          <div>
            <dt>Giờ ra thực tế</dt>
            <dd>{{ timeText(detail.ngayGioRaThucTe, detail.ngayChamCong) }}</dd>
          </div>
          <div>
            <dt>Số lượt quét</dt>
            <dd>{{ detail.soLanQuet ?? '—' }}</dd>
          </div>
          <div>
            <dt>Phút làm việc</dt>
            <dd>{{ detail.soPhutLamViec ?? '—' }}</dd>
          </div>
          <div>
            <dt>Phút đi trễ / về sớm</dt>
            <dd>{{ detail.soPhutVaoTre ?? '—' }} / {{ detail.soPhutVeSom ?? '—' }}</dd>
          </div>
          <div>
            <dt>Trạng thái công</dt>
            <dd>{{ statuses[detail.trangThaiCong || '']?.label || 'Chưa xác định' }}</dd>
          </div>
          <div>
            <dt>Khóa</dt>
            <dd>{{ detail.locked == null ? '—' : detail.locked ? 'Đã khóa' : 'Chưa khóa' }}</dd>
          </div>
          <div>
            <dt>Khoảng kỳ công</dt>
            <dd>{{ dateText(detail.tuNgay ?? null) }} – {{ dateText(detail.denNgay ?? null) }}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{{ detail.email || '—' }}</dd>
          </div>
          <div>
            <dt>Giới tính</dt>
            <dd>
              {{ { M: 'Nam', F: 'Nữ', true: 'Nam', false: 'Nữ' }[String(detail.gioiTinh)] || '—' }}
            </dd>
          </div>
          <div>
            <dt>Trạng thái kỳ</dt>
            <dd>{{ periodStatuses[detail.trangThai as PeriodStatus] || '—' }}</dd>
          </div>
          <div>
            <dt>Ngày sinh</dt>
            <dd>{{ dateText(detail.ngaySinh ?? null) }}</dd>
          </div>
          <div>
            <dt>Phân ca</dt>
            <dd>{{ detail.bangPhanCaId ? 'Đã phân ca' : 'Chưa phân ca' }}</dd>
          </div>
          <div>
            <dt>Phút tiêu chuẩn / qua đêm</dt>
            <dd>{{ detail.soPhutTieuChuan ?? '—' }} / {{ detail.soPhutQuaDem ?? '—' }}</dd>
          </div>
          <div>
            <dt>Nghỉ có lương / không lương / bù</dt>
            <dd>
              {{ detail.nghiPhepHuongLuong ?? '—' }} / {{ detail.nghiPhepKhongLuong ?? '—' }} /
              {{ detail.nghiPhepBu ?? '—' }}
            </dd>
          </div>
          <div>
            <dt>Loại nghỉ phép</dt>
            <dd>
              {{ leaveTypeName || (detail.maLoaiNghiPhep ? 'Đã ghi nhận' : 'Chưa ghi nhận') }}
            </dd>
          </div>
          <div>
            <dt>Ngày lễ / cuối tuần</dt>
            <dd>{{ detail.ngayLe ? 'Ngày lễ' : detail.ngayCuoiTuan ? 'Cuối tuần' : '—' }}</dd>
          </div>
          <div>
            <dt>Cách tính ca</dt>
            <dd>
              {{ detail.toanCa == null ? '—' : detail.toanCa ? 'Toàn ca' : 'Một phần ca'
              }}<small v-if="detail.tinhCaDem">Tính ca đêm</small>
            </dd>
          </div>
          <div>
            <dt>Số lần chỉnh sửa</dt>
            <dd>{{ detail.chinhSuaCongLan ?? '—' }}</dd>
          </div>
          <div>
            <dt>Cập nhật lần cuối</dt>
            <dd>{{ timeText(detail.ngayCapNhatLaiCong ?? null, null) }}</dd>
          </div>
        </dl>
        <div v-if="missingLogs || unassignedLogs" class="daily-dialog-actions daily-detail-actions">
          <AppButton
            v-if="missingLogs && canCalculate"
            label="Điều chỉnh công"
            icon="pi pi-pencil"
            :disabled="!!detail.locked"
            @click="openAdjustment"
          />
          <AppButton
            v-if="missingLogs && detail.maNhanVien && permission.can('leave', 'create')"
            label="Nghỉ phép"
            icon="pi pi-calendar"
            outlined
            @click="leaveOpen = true"
          />
          <template v-if="unassignedLogs">
            <p>Để lưu tăng ca, cần phân ca cho nhân viên vào ngày này.</p>
            <AppButton label="Bổ sung tăng ca" icon="pi pi-clock" disabled />
          </template>
        </div>
      </section>
    </Drawer>
    <Dialog
      v-model:visible="adjustmentOpen"
      header="Điều chỉnh công"
      modal
      :closable="!savingAdjustment"
      :close-on-escape="!savingAdjustment"
      :style="{ width: 'min(480px, 94vw)' }"
    >
      <form class="daily-dialog" @submit.prevent="saveAdjustment">
        <label
          >Giờ vào thực tế<input
            v-model="adjustment.start"
            type="datetime-local"
            step="1"
            required
            :disabled="savingAdjustment"
        /></label>
        <label
          >Giờ ra thực tế<input
            v-model="adjustment.end"
            type="datetime-local"
            step="1"
            required
            :disabled="savingAdjustment"
        /></label>
        <p v-if="adjustmentError" class="daily-notice daily-error" role="alert">
          {{ adjustmentError }}
        </p>
        <div class="daily-dialog-actions">
          <AppButton
            type="button"
            label="Hủy"
            outlined
            :disabled="savingAdjustment"
            @click="adjustmentOpen = false"
          />
          <AppButton
            type="submit"
            label="Lưu điều chỉnh"
            :loading="savingAdjustment"
            :disabled="savingAdjustment"
          />
        </div>
      </form>
    </Dialog>
    <Dialog
      v-model:visible="leaveOpen"
      header="Tạo đơn nghỉ phép"
      modal
      :closable="!leaveBusy"
      :close-on-escape="!leaveBusy"
      :style="{ width: 'min(660px, 94vw)' }"
    >
      <LeaveRequestForm
        v-if="leaveOpen && detail?.maNhanVien && permission.can('leave', 'create')"
        :employee-id="detail.maNhanVien"
        :employee-name="personName(detail)"
        :initial-date="detail.ngayChamCong?.slice(0, 10)"
        @busy="leaveBusy = $event"
        @close="leaveOpen = false"
        @saved="
          leaveOpen = false;
          closeDetail();
          loadRows();
        "
      />
    </Dialog>
  </section>
</template>

<style scoped>
.daily-attendance {
  display: grid;
  gap: 16px;
  min-width: 0;
  font-size: 14px;
}
.daily-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}
.daily-heading h1,
.daily-heading h2,
.daily-heading p,
.daily-dialog h2,
.daily-dialog p {
  margin: 0;
}
.daily-heading h1 {
  font-size: clamp(22px, 3vw, 29px);
}
.daily-heading h2,
.daily-dialog h2 {
  font-size: 18px;
}
.daily-heading p {
  margin-top: 4px;
  color: var(--p-text-muted-color, #475569);
}
.daily-filters,
.daily-results {
  min-width: 0;
  border: 1px solid var(--p-content-border-color, #dce5ef);
  border-radius: 12px;
  background: var(--surface, #fff);
}
.daily-filters {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 160px), 1fr));
  align-items: end;
  gap: 12px;
  padding: 14px;
}
.daily-filters label,
.daily-dialog > label {
  display: grid;
  min-width: 0;
  gap: 5px;
  font-weight: 600;
}
.daily-filters :is(select, input),
.daily-dialog select {
  min-width: 0;
  width: 100%;
  min-height: 38px;
  padding: 6px 8px;
  border: 1px solid var(--p-form-field-border-color, #cbd5e1);
  border-radius: 7px;
  background: var(--surface, #fff);
  color: inherit;
  font: inherit;
  font-weight: 400;
}
.daily-results-header,
.daily-state {
  padding: 14px;
}
.daily-state {
  margin: 0;
  color: var(--p-text-muted-color, #475569);
}
.daily-table-scroll {
  min-width: 0;
  overflow: auto;
  max-height: min(67vh, 620px);
  border-block: 1px solid #acc5b5;
  scrollbar-color: #9cbaaa #eef4ef;
}
.daily-legend {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 16px;
  padding: 0 14px 12px;
  color: #475569;
  font-size: 12px;
}
.daily-legend > span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.daily-table {
  min-width: 100%;
  width: max-content;
  border-spacing: 0;
  text-align: center;
  font-size: 13px;
}
.daily-table :is(th, td) {
  min-width: 42px;
  padding: 4px;
  height: 42px;
  border-inline-end: 1px solid #dce7df;
  border-block-end: 1px solid #dce7df;
  background: #fff;
  font-variant-numeric: tabular-nums;
}
.daily-table tbody tr:nth-child(even) > * {
  background: #f6faf7;
}
.daily-table tbody td.daily-weekend {
  background: #fff8e8;
}
.daily-table tbody tr:hover .daily-person,
.daily-table tbody tr:focus-within .daily-person {
  background: #e8f3eb;
}
.daily-table thead th {
  position: sticky;
  top: 0;
  z-index: 2;
  background: #dceee2;
  color: #244f39;
}
.daily-table thead .daily-weekend {
  background: #ffeac2;
  color: #79510c;
}
.daily-table .daily-person {
  position: sticky;
  inset-inline-start: 0;
  z-index: 1;
  width: clamp(150px, 21vw, 238px);
  min-width: clamp(150px, 21vw, 238px);
  max-width: 238px;
  text-align: left;
  padding-inline: 10px;
  box-shadow: 4px 0 5px -4px #587766;
}
.daily-table thead .daily-person {
  z-index: 3;
}
.daily-table small {
  display: block;
  margin-top: 2px;
  font-size: 11px;
  color: inherit;
  font-weight: 500;
}
.daily-table .daily-person small {
  color: #475569;
}
.daily-symbol {
  display: inline-grid;
  place-items: center;
  min-width: 23px;
  height: 23px;
  border: 0;
  border-radius: 5px;
  font: inherit;
  font-weight: 750;
}
.daily-cell-button {
  min-width: 30px;
  padding-inline: 4px;
  white-space: nowrap;
  height: 30px;
  cursor: pointer;
}
.daily-cell-button:hover {
  box-shadow: inset 0 0 0 1px currentColor;
}
.daily-cell-button:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 1px;
}
.daily-symbol.normal {
  background: #d9f2df;
  color: #176239;
}
.daily-symbol.check {
  background: #fce3de;
  color: #942b24;
}
.daily-symbol.leave {
  background: #e9ecf2;
  color: #46556e;
}
.daily-symbol.overtime {
  background: #dbe9ff;
  color: #194d9a;
}
.daily-no-data {
  color: #758297;
}
.daily-table tbody td.daily-holiday {
  background: #fcecf0;
}
.daily-table thead .daily-holiday {
  background: #f7dce5;
  color: #782742;
}
.daily-symbol.half {
  background: #fff0cf;
  color: #774803;
}
.daily-holiday-swatch,
.daily-shift-dot {
  width: 12px;
  height: 12px;
  border-radius: 3px;
  background: var(--shift-color, #f4c7d5);
}
.daily-cell-button.normal:has(.daily-shift-code) {
  display: inline-flex;
  justify-content: center;
  background: var(--shift-background, #edf2f6);
}
.daily-shift-code {
  color: var(--shift-color, #176239);
}
[data-shift='A'] {
  --shift-background: #ffebd8;
  --shift-color: #a65317;
}
[data-shift='M'] {
  --shift-background: #d9f2df;
  --shift-color: #15834f;
}
[data-shift='N'] {
  --shift-background: #ece3ff;
  --shift-color: #7144b9;
}
[data-shift='D'] {
  --shift-background: #e2efff;
  --shift-color: #2268b6;
}
.daily-dialog input {
  padding: 8px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font: inherit;
}
.daily-detail-actions {
  align-items: center;
  flex-wrap: wrap;
}
.daily-weekend-swatch {
  width: 16px;
  height: 16px;
  border: 1px solid #e6cb91;
  border-radius: 3px;
  background: #fff3d7;
}
.daily-detail-fields small {
  display: block;
  margin-top: 3px;
  color: var(--p-text-muted-color, #475569);
}
.daily-notice {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 5px 12px;
  margin: 0;
  padding: 10px 14px;
  border-radius: 8px;
  background: #f4f7fb;
  overflow-wrap: anywhere;
}
.daily-error {
  background: #fcebea;
  color: #862a22;
}
.daily-success {
  background: #e7f6ed;
  color: #17553d;
}
.daily-dialog {
  display: grid;
  gap: 14px;
  min-width: 0;
  font-size: 15px;
}
.daily-dialog fieldset {
  display: grid;
  gap: 8px;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
}
.daily-dialog legend {
  margin-bottom: 8px;
  font-weight: 650;
}
.daily-choice {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  padding: 10px;
  border: 1px solid var(--p-content-border-color, #dce5ef);
  border-radius: 8px;
  cursor: pointer;
}
.daily-choice.selected {
  border-color: var(--accent, #0067c0);
  background: #edf5ff;
}
.daily-choice small {
  display: block;
  margin-top: 4px;
}
.daily-dialog-actions {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 8px;
}
.daily-detail-fields {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 180px), 1fr));
  gap: 12px;
  margin: 0;
}
.daily-detail-fields > div {
  padding: 10px;
  border: 1px solid var(--p-content-border-color, #dce5ef);
  border-radius: 8px;
  overflow-wrap: anywhere;
}
.daily-detail-fields dt {
  color: var(--p-text-muted-color, #475569);
}
.daily-detail-fields dd {
  margin: 4px 0 0;
  font-weight: 650;
}
</style>
