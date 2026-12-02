<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { onBeforeRouteLeave, onBeforeRouteUpdate } from 'vue-router';
import { gql } from '@apollo/client/core';
import AppButton from '@/components/common/AppButton.vue';
import { usePermission } from '@/composables/usePermission';
import ImportSyncDialog from './ImportSyncDialog.vue';
import { apolloClient } from '@/services/graphql/apollo';
import {
  getScheduleDepartments,
  type ScheduleDepartment,
} from '@/services/modules/schedule-shift.service';
import { getScheduleAssignments } from '@/services/modules/schedule-assignment.service';
import type { Assignment } from '@/types/schedule';
import { formatLocalDate } from '@/utils/date.utils';

interface MonthlyAttendanceDayLog {
  ngayTrongThang: number;
  logDau: string | null;
  logCuoi: string | null;
}
interface MonthlyAttendanceEmployee {
  maNhanVien: string;
  hoTen: string;
  maBoPhan: string | null;
  tenBoPhan: string | null;
  maCa: string | null;
  tenCa: string | null;
  cacNgay: MonthlyAttendanceDayLog[] | null;
}
interface AttendanceCalendarCard {
  key: string;
  shift: string;
  shiftTime: string;
  logIn: string;
  logOut: string;
  status: 'complete' | 'partial' | 'missing' | 'off' | 'unscheduled';
  statusLabel: string;
}
interface AttendanceCalendarEmployee {
  code: string;
  name: string;
  department: string;
  days: Record<number, AttendanceCalendarCard[]>;
}

const MONTHLY_ATTENDANCE_LOG_REPORT = gql`
  query BaoCaoTongHopLogChamCongThang($thang: Int!, $nam: Int!, $maBoPhan: String) {
    baoCaoTongHopLogChamCongThang(thang: $thang, nam: $nam, maBoPhan: $maBoPhan) {
      isResults
      message
      data {
        maNhanVien
        hoTen
        maBoPhan
        tenBoPhan
        maCa
        tenCa
        cacNgay {
          ngayTrongThang
          logDau
          logCuoi
        }
      }
    }
  }
`;

const now = new Date();
const permission = usePermission();
const canSync = computed(() => permission.can('attendance', 'create'));
const importVisible = ref(false);
const importBusy = ref(false);
const selectedMonth = ref(now.getMonth() + 1);
const selectedYear = ref(now.getFullYear());
const selectedDepartment = ref('');
const departments = ref<ScheduleDepartment[]>([]);
const departmentLoading = ref(false);
const departmentError = ref('');
const reportRows = ref<MonthlyAttendanceEmployee[]>([]);
const assignments = ref<Assignment[]>([]);
const reportLoading = ref(false);
const reportError = ref('');
const monthOptions = Array.from({ length: 12 }, (_, index) => ({
  value: index + 1,
  label: String(index + 1).padStart(2, '0'),
}));
const daysInMonth = computed(() => new Date(selectedYear.value, selectedMonth.value, 0).getDate());
const monthDays = computed(() =>
  Array.from({ length: daysInMonth.value }, (_, index) => {
    const date = new Date(selectedYear.value, selectedMonth.value - 1, index + 1);
    return {
      day: index + 1,
      weekday: new Intl.DateTimeFormat('vi-VN', { weekday: 'short' }).format(date),
      isToday: formatLocalDate(date) === formatLocalDate(new Date()),
    };
  }),
);
function clockTime(value: string | null | undefined) {
  if (!value) return '';
  return value.match(/(?:T|^)(\d{2}:\d{2})/)?.[1] ?? '';
}
function buildCalendarCard(
  assignment: Assignment,
  report: MonthlyAttendanceEmployee | undefined,
  day: number,
): AttendanceCalendarCard {
  const log = report?.cacNgay?.find((entry) => entry.ngayTrongThang === day);
  const first = clockTime(log?.logDau);
  const last = clockTime(log?.logCuoi);
  if (assignment.status !== 'SCHEDULED' || assignment.shiftId.trim().toUpperCase() === 'DO000')
    return {
      key: assignment.id,
      shift: assignment.status === 'LEAVE' ? 'Nghỉ phép' : 'Nghỉ',
      shiftTime: '',
      logIn: first || '—',
      logOut: last || '—',
      status: 'off',
      statusLabel: assignment.status === 'LEAVE' ? 'Nghỉ phép' : 'Ngày nghỉ',
    };
  const status = first && last ? 'complete' : first || last ? 'partial' : 'missing';
  const start = clockTime(assignment.startTime);
  const end = clockTime(assignment.endTime);
  const label = {
    complete: 'Đủ log',
    partial: 'Thiếu log',
    missing: 'Thiếu công',
  }[status];
  return {
    key: assignment.id,
    shift: assignment.shiftSymbol || assignment.shiftId,
    shiftTime: start && end
      ? `${start}–${end}${assignment.crossDay ? ' +1' : ''}`
      : 'Chưa có giờ ca',
    logIn: first || '—',
    logOut: last || '—',
    status,
    statusLabel: label,
  };
}
const calendarEmployees = computed<AttendanceCalendarEmployee[]>(() => {
  const employees = new Map<string, AttendanceCalendarEmployee>();
  const reportByShift = new Map<string, MonthlyAttendanceEmployee>();
  for (const report of reportRows.value) {
    const code = report.maNhanVien?.trim();
    if (!code) continue;
    reportByShift.set(`${code}|${report.maCa?.trim() || ''}`, report);
    if (!employees.has(code))
      employees.set(code, {
        code,
        name: report.hoTen || code,
        department: report.tenBoPhan || report.maBoPhan || 'Chưa có bộ phận',
        days: {},
      });
  }
  for (const assignment of assignments.value) {
    if (String(assignment.apiStatus).trim() === '5') continue;
    const code = assignment.employeeId.trim();
    const employee = employees.get(code) || {
      code,
      name: assignment.employeeName || code,
      department: assignment.departmentName || assignment.departmentCode || 'Chưa có bộ phận',
      days: {},
    };
    employees.set(employee.code, employee);
    const day = Number(assignment.date.slice(8, 10));
    if (day < 1 || day > daysInMonth.value) continue;
    const report = reportByShift.get(`${code}|${assignment.shiftId.trim()}`);
    (employee.days[day] ||= []).push(buildCalendarCard(assignment, report, day));
  }
  for (const report of reportRows.value) {
    const code = report.maNhanVien?.trim();
    if (!code) continue;
    const employee = employees.get(code)!;
    for (const log of report.cacNgay || []) {
      const day = log.ngayTrongThang;
      if (day < 1 || day > daysInMonth.value) continue;
      const first = clockTime(log.logDau);
      const last = clockTime(log.logCuoi);
      if (!first && !last) continue;
      // The monthly report can repeat the same punches under several shift codes.
      const key = `log|${first}|${last}`;
      if (employee.days[day]?.some((card) => card.status !== 'unscheduled' || card.key === key))
        continue;
      (employee.days[day] ||= []).push({
        key,
        shift: 'Log chấm công',
        shiftTime: '',
        logIn: first || '—',
        logOut: last || '—',
        status: 'unscheduled',
        statusLabel: 'Ngoài lịch',
      });
    }
  }
  return [...employees.values()].sort((a, b) => a.name.localeCompare(b.name, 'vi'));
});
const logSummary = computed(() => {
  const cards = calendarEmployees.value.flatMap((employee) => Object.values(employee.days).flat());
  return {
    complete: cards.filter((card) => card.status === 'complete').length,
    partial: cards.filter((card) => card.status === 'partial').length,
    missing: cards.filter((card) => card.status === 'missing').length,
  };
});
let requestSequence = 0;

function openImport() {
  if (canSync.value && !importBusy.value) importVisible.value = true;
}

function closeImport() {
  if (importBusy.value || !importVisible.value) return;
  importVisible.value = false;
  void loadReport();
}

onBeforeRouteLeave(() => !importBusy.value);
onBeforeRouteUpdate(() => !importBusy.value);

async function loadDepartments() {
  departmentLoading.value = true;
  departmentError.value = '';
  try {
    departments.value = await getScheduleDepartments();
  } catch (error) {
    departmentError.value = error instanceof Error ? error.message : String(error);
  } finally {
    departmentLoading.value = false;
  }
}

async function loadReport() {
  if (
    !Number.isInteger(selectedMonth.value) ||
    selectedMonth.value < 1 ||
    selectedMonth.value > 12 ||
    !Number.isInteger(selectedYear.value) ||
    selectedYear.value < 2000 ||
    selectedYear.value > 2100
  ) {
    reportError.value = 'Vui lòng chọn tháng và năm hợp lệ.';
    reportRows.value = [];
    assignments.value = [];
    return;
  }

  const requestId = ++requestSequence;
  const month = selectedMonth.value;
  const year = selectedYear.value;
  const from = formatLocalDate(new Date(year, month - 1, 1));
  const to = formatLocalDate(new Date(year, month, 0));
  reportLoading.value = true;
  reportError.value = '';
  try {
    const [response, schedule] = await Promise.all([
      apolloClient.query<{
        baoCaoTongHopLogChamCongThang: {
          isResults: boolean;
          message: string | null;
          data: MonthlyAttendanceEmployee[] | null;
        };
      }>({
        query: MONTHLY_ATTENDANCE_LOG_REPORT,
        variables: {
          thang: month,
          nam: year,
          maBoPhan: selectedDepartment.value || null,
        },
        fetchPolicy: 'no-cache',
        errorPolicy: 'none',
      }),
      getScheduleAssignments(from, to, selectedDepartment.value || null),
    ]);
    if (requestId !== requestSequence) return;
    const result = response.data?.baoCaoTongHopLogChamCongThang;
    if (!result?.isResults)
      throw new Error(result?.message || 'Không thể tải báo cáo tổng hợp log chấm công.');
    reportRows.value = result.data || [];
    assignments.value = schedule.assignments;
  } catch (error) {
    if (requestId === requestSequence) {
      reportRows.value = [];
      assignments.value = [];
      reportError.value = error instanceof Error ? error.message : String(error);
    }
  } finally {
    if (requestId === requestSequence) reportLoading.value = false;
  }
}

onMounted(() => void loadDepartments());
watch([selectedMonth, selectedYear, selectedDepartment], () => void loadReport(), {
  immediate: true,
});
</script>

<template>
  <main class="attendance-monthly-report">
    <header class="report-heading">
      <div>
        <p class="report-eyebrow">ĐỒNG BỘ DỮ LIỆU CHẤM CÔNG</p>
        <h1>Báo cáo tổng hợp log chấm công</h1>
        <p class="report-description">Log đầu và log cuối theo nhân viên, ca làm việc và từng ngày trong tháng.</p>
      </div>
      <div class="report-actions">
        <AppButton
          v-if="canSync"
          label="Đồng bộ dữ liệu máy chấm công"
          icon="pi pi-upload"
          :disabled="importBusy"
          @click="openImport"
        />
        <AppButton
          label="Tải lại"
          icon="pi pi-refresh"
          severity="secondary"
          outlined
          :loading="reportLoading"
          :disabled="reportLoading"
          @click="loadReport"
        />
      </div>
    </header>

    <section class="report-filters" aria-label="Bộ lọc báo cáo">
      <label>
        Tháng
        <select v-model.number="selectedMonth" :disabled="reportLoading">
          <option v-for="month in monthOptions" :key="month.value" :value="month.value">
            {{ month.label }}
          </option>
        </select>
      </label>
      <label>
        Năm
        <input
          v-model.number="selectedYear"
          type="number"
          min="2000"
          max="2100"
          step="1"
          :disabled="reportLoading"
        >
      </label>
      <label>
        Bộ phận
        <select v-model="selectedDepartment" :disabled="departmentLoading || reportLoading">
          <option value="">Tất cả bộ phận</option>
          <option v-for="department in departments" :key="department.code" :value="department.code">
            {{ department.name }}
          </option>
        </select>
      </label>
      <AppButton
        label="Lọc báo cáo"
        icon="pi pi-filter"
        :loading="reportLoading"
        :disabled="reportLoading"
        @click="loadReport"
      />
    </section>

    <p v-if="departmentLoading" class="report-state" role="status">Đang tải danh sách bộ phận…</p>
    <div v-else-if="departmentError" class="report-state report-error" role="alert">
      {{ departmentError }}
      <AppButton label="Tải lại bộ phận" text @click="loadDepartments" />
    </div>
    <p v-if="reportLoading" class="report-state" role="status">Đang tải báo cáo…</p>
    <p v-else-if="reportError" class="report-state report-error" role="alert">{{ reportError }}</p>

    <section v-if="!reportLoading && !reportError" class="attendance-calendar-panel">
      <header class="attendance-calendar-heading">
        <div>
          <span class="attendance-calendar-eyebrow">BẢNG CÔNG THEO NGÀY</span>
          <h2>
            Lịch chấm công tháng {{ String(selectedMonth).padStart(2, '0') }}/{{ selectedYear }}
          </h2>
          <p>
            {{ selectedDepartment
              ? departments.find((item) => item.code === selectedDepartment)?.name || selectedDepartment
              : 'Tất cả bộ phận' }}
            <span aria-hidden="true"> · </span>{{ calendarEmployees.length }} nhân viên
          </p>
        </div>
        <div class="attendance-calendar-legend" aria-label="Chú giải trạng thái">
          <span><i class="legend-dot complete" />Đủ log</span>
          <span><i class="legend-dot partial" />Thiếu log</span>
          <span><i class="legend-dot missing" />Thiếu công</span>
          <span><i class="legend-dot off" />Ngày nghỉ</span>
        </div>
      </header>

      <div class="attendance-calendar-stats" aria-label="Tổng hợp tình trạng log">
        <article class="stat-total">
          <span class="stat-icon"><i class="pi pi-users" aria-hidden="true" /></span>
          <span><small>Nhân viên</small><strong>{{ calendarEmployees.length }}</strong></span>
        </article>
        <article class="stat-complete">
          <span class="stat-icon"><i class="pi pi-check-circle" aria-hidden="true" /></span>
          <span><small>Đủ log</small><strong>{{ logSummary.complete }}</strong></span>
        </article>
        <article class="stat-partial">
          <span class="stat-icon"><i class="pi pi-exclamation-circle" aria-hidden="true" /></span>
          <span><small>Thiếu log</small><strong>{{ logSummary.partial }}</strong></span>
        </article>
        <article class="stat-missing">
          <span class="stat-icon"><i class="pi pi-clock" aria-hidden="true" /></span>
          <span><small>Chưa có log</small><strong>{{ logSummary.missing }}</strong></span>
        </article>
      </div>

      <div
        class="attendance-calendar-scroll"
        role="region"
        aria-label="Lịch chấm công theo nhân viên và ngày, có thể cuộn ngang để xem toàn tháng"
        tabindex="0"
      >
        <table class="attendance-calendar-table">
          <colgroup>
            <col class="employee-column">
            <col v-for="day in monthDays" :key="'col-' + day.day" class="day-column">
          </colgroup>
          <thead>
            <tr>
              <th class="employee-heading" scope="col">Nhân viên</th>
              <th
                v-for="day in monthDays"
                :key="day.day"
                scope="col"
                :class="{ 'is-today': day.isToday, 'is-weekend': [0, 6].includes(new Date(selectedYear, selectedMonth - 1, day.day).getDay()) }"
              >
                <span>{{ day.weekday }}</span>
                <strong>{{ String(day.day).padStart(2, '0') }}</strong>
                <i v-if="day.isToday" class="today-dot" aria-label="Hôm nay" />
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="employee in calendarEmployees" :key="employee.code">
              <th class="employee-cell" scope="row">
                <strong>{{ employee.name }}</strong>
                <span>{{ employee.code }}</span>
                <small>{{ employee.department }}</small>
              </th>
              <td
                v-for="day in monthDays"
                :key="employee.code + '-' + day.day"
                class="calendar-day-cell"
                :class="{ 'today-cell': day.isToday }"
              >
                <div v-if="employee.days[day.day]?.length" class="calendar-shift-list">
                  <article
                    v-for="card in employee.days[day.day]"
                    :key="card.key"
                    class="calendar-shift-card"
                    :class="'status-' + card.status"
                  >
                    <div class="shift-card-heading">
                      <strong>{{ card.shift }}</strong>
                      <span>{{ card.statusLabel }}</span>
                    </div>
                    <div v-if="card.shiftTime" class="shift-scheduled-time">
                      <i class="pi pi-clock" aria-hidden="true" />{{ card.shiftTime }}
                    </div>
                    <div v-else-if="card.status === 'unscheduled'" class="shift-scheduled-time">
                      <i class="pi pi-info-circle" aria-hidden="true" />Không có lịch ca
                    </div>
                    <div class="shift-log-times">
                      <span><small>Vào</small><strong>{{ card.logIn }}</strong></span>
                      <span><small>Ra</small><strong>{{ card.logOut }}</strong></span>
                    </div>
                  </article>
                </div>
                <span v-else class="calendar-empty-day">—</span>
              </td>
            </tr>
            <tr v-if="!calendarEmployees.length">
              <td :colspan="monthDays.length + 1" class="calendar-empty-state">
                <i class="pi pi-calendar" aria-hidden="true" />
                <strong>Chưa có lịch phân ca hoặc dữ liệu log</strong>
                <span>Thử chọn bộ phận khác hoặc tải lại báo cáo.</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
    <ImportSyncDialog
      v-if="importVisible"
      :visible="importVisible"
      @busy="importBusy = $event"
      @close="closeImport"
    />
  </main>
</template>

<style scoped>
.attendance-monthly-report {
  display: grid;
  gap: 20px;
  min-width: 0;
}
.report-heading,
.report-actions,
.report-table-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
.report-actions {
  flex-wrap: wrap;
  justify-content: flex-end;
}
.report-eyebrow {
  margin: 0 0 6px;
  color: var(--accent);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
}
.report-heading h1 {
  margin: 0;
  font-size: 24px;
}
.report-description {
  margin: 8px 0 0;
  color: var(--muted);
  font-size: 13px;
}
.report-filters {
  display: grid;
  grid-template-columns: minmax(130px, 0.7fr) minmax(130px, 0.7fr) minmax(220px, 1.5fr) auto;
  align-items: end;
  gap: 14px;
  padding: 18px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--surface);
}
.report-filters label {
  display: grid;
  gap: 7px;
  color: var(--text);
  font-size: 12px;
  font-weight: 600;
}
.report-filters select,
.report-filters input {
  width: 100%;
  min-height: 40px;
  padding: 8px 10px;
  border: 1px solid var(--line);
  border-radius: 6px;
  background: var(--surface);
  color: inherit;
  font: inherit;
}
.report-state {
  margin: 0;
  color: var(--muted);
  font-size: 13px;
}
.report-error {
  color: #b42318;
}
.attendance-calendar-panel {
  min-width: 0;
  padding: 22px;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--surface);
  box-shadow: 0 2px 8px #0f172a08;
}
.attendance-calendar-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 20px;
}
.attendance-calendar-eyebrow {
  color: #0369a1;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
}
.attendance-calendar-heading h2 {
  margin: 6px 0 5px;
  color: #0f172a;
  font-size: 19px;
}
.attendance-calendar-heading p {
  margin: 0;
  color: #64748b;
  font-size: 12px;
}
.attendance-calendar-legend {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 9px 14px;
  padding: 11px 13px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #f8fafc;
}
.attendance-calendar-legend > span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #475569;
  font-size: 12px;
}
.legend-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}
.legend-dot.complete { background: #16a34a; }
.legend-dot.partial { background: #d97706; }
.legend-dot.missing { background: #dc2626; }
.legend-dot.off { background: #94a3b8; }
.attendance-calendar-stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 18px;
}
.attendance-calendar-stats article {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  padding: 13px 15px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #fff;
}
.attendance-calendar-stats .stat-icon {
  display: grid;
  width: 36px;
  height: 36px;
  flex: 0 0 36px;
  place-items: center;
  border-radius: 10px;
  font-size: 15px;
}
.attendance-calendar-stats small,
.attendance-calendar-stats strong {
  display: block;
}
.attendance-calendar-stats small {
  color: #64748b;
  font-size: 11px;
}
.attendance-calendar-stats strong {
  margin-top: 3px;
  color: #0f172a;
  font-size: 19px;
}
.stat-total .stat-icon { background: #eff6ff; color: #2563eb; }
.stat-complete .stat-icon { background: #ecfdf3; color: #15803d; }
.stat-partial .stat-icon { background: #fffbeb; color: #b45309; }
.stat-missing .stat-icon { background: #fef2f2; color: #b91c1c; }
.attendance-calendar-scroll {
  width: 100%;
  max-height: min(72vh, 780px);
  min-height: 240px;
  overflow: auto;
  overscroll-behavior: contain;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  scrollbar-color: #94a3b8 #f1f5f9;
  scrollbar-width: thin;
}
.attendance-calendar-scroll:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
.attendance-calendar-scroll::-webkit-scrollbar {
  width: 10px;
  height: 10px;
}
.attendance-calendar-scroll::-webkit-scrollbar-track { background: #f1f5f9; }
.attendance-calendar-scroll::-webkit-scrollbar-thumb {
  border: 2px solid #f1f5f9;
  border-radius: 999px;
  background: #94a3b8;
}
.attendance-calendar-table {
  width: max-content;
  min-width: 100%;
  border-spacing: 0;
  border-collapse: separate;
  table-layout: fixed;
  color: #334155;
  font-size: 11px;
}
.employee-column { width: 224px; }
.day-column { width: 138px; }
.attendance-calendar-table th,
.attendance-calendar-table td {
  padding: 8px;
  border-right: 1px solid #edf0f4;
  border-bottom: 1px solid #edf0f4;
  vertical-align: top;
}
.attendance-calendar-table thead th {
  position: sticky;
  top: 0;
  z-index: 4;
  height: 61px;
  background: #f8fafc;
  text-align: center;
}
.attendance-calendar-table thead th span,
.attendance-calendar-table thead th strong { display: block; }
.attendance-calendar-table thead th span {
  color: #64748b;
  font-size: 10px;
  font-weight: 500;
  text-transform: capitalize;
}
.attendance-calendar-table thead th strong {
  margin-top: 3px;
  color: #1e293b;
  font-size: 14px;
}
.attendance-calendar-table thead th.is-weekend { background: #f1f5f9; }
.attendance-calendar-table thead th.is-today { background: #eff6ff; }
.attendance-calendar-table th.employee-heading {
  left: 0;
  z-index: 6;
  padding: 20px 14px;
  border-right-color: #e2e8f0;
  text-align: left;
}
.today-dot {
  position: absolute;
  top: 9px;
  right: 8px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #2563eb;
}
.employee-cell {
  position: sticky;
  left: 0;
  z-index: 2;
  min-width: 224px;
  background: #fff;
  text-align: left;
  box-shadow: 3px 0 5px #0f172a08;
}
.employee-cell strong,
.employee-cell span,
.employee-cell small {
  display: block;
  overflow-wrap: anywhere;
}
.employee-cell strong { color: #1e293b; font-size: 12px; }
.employee-cell span {
  margin-top: 4px;
  color: #2563eb;
  font-size: 10px;
  font-weight: 600;
}
.employee-cell small { margin-top: 5px; color: #64748b; font-size: 10px; }
.calendar-day-cell { height: 92px; background: #fff; }
.calendar-day-cell.today-cell { background: #f8fbff; }
.calendar-shift-list { display: grid; gap: 5px; }
.calendar-shift-card {
  min-width: 120px;
  padding: 7px;
  border: 1px solid;
  border-left-width: 3px;
  border-radius: 7px;
}
.calendar-shift-card.status-complete { border-color: #bbf7d0; border-left-color: #16a34a; background: #f0fdf4; }
.calendar-shift-card.status-partial { border-color: #fde68a; border-left-color: #d97706; background: #fffbeb; }
.calendar-shift-card.status-missing { border-color: #fecaca; border-left-color: #dc2626; background: #fef2f2; }
.calendar-shift-card.status-off { border-color: #e2e8f0; border-left-color: #94a3b8; background: #f8fafc; }
.calendar-shift-card.status-unscheduled { border-color: #ddd6fe; border-left-color: #7c3aed; background: #f5f3ff; }
.shift-card-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 5px;
}
.shift-card-heading strong { color: #1e293b; font-size: 11px; }
.shift-card-heading span { color: #475569; font-size: 9px; text-align: right; }
.shift-scheduled-time {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-top: 5px;
  color: #475569;
  font-size: 10px;
}
.shift-scheduled-time i { font-size: 10px; }
.shift-log-times {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px;
  margin-top: 6px;
  padding-top: 5px;
  border-top: 1px solid #0000000d;
}
.shift-log-times span { display: grid; gap: 2px; }
.shift-log-times small { color: #64748b; font-size: 9px; }
.shift-log-times strong { color: #334155; font-size: 10px; }
.calendar-empty-day { display: block; padding-top: 14px; color: #cbd5e1; text-align: center; }
.calendar-empty-state { height: 220px; text-align: center; vertical-align: middle !important; }
.calendar-empty-state > * { display: block; margin: 7px auto; }
.calendar-empty-state > i { color: #94a3b8; font-size: 24px; }
.calendar-empty-state > strong { color: #334155; font-size: 14px; }
.calendar-empty-state > span { color: #64748b; font-size: 12px; }
@media (max-width: 850px) {
  .report-filters {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 600px) {
  .report-heading {
    align-items: flex-start;
    flex-direction: column;
  }
  .report-actions {
    justify-content: flex-start;
  }
  .report-filters {
    grid-template-columns: 1fr;
  }
  .attendance-calendar-panel {
    padding: 14px;
  }
  .attendance-calendar-heading {
    flex-direction: column;
  }
  .attendance-calendar-legend {
    justify-content: flex-start;
  }
  .attendance-calendar-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
