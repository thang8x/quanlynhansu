<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import { monthDates } from '@/modules/monthly-attendance/monthly.utils';
import type { AttendanceCheckDetail } from './phase-one.service';
import ReconciliationDayDetails from './ReconciliationDayDetails.vue';
import { reconciliationAdministrativeEmployees, reconciliationShiftSymbol, type ReconciliationShift } from './reconciliation-shift-display';

const props = defineProps<{
  rows: AttendanceCheckDetail[];
  periodRows?: AttendanceCheckDetail[];
  positions: ReadonlyMap<string, string>;
  shifts: ReadonlyMap<string, ReconciliationShift>;
  year: number;
  month: number;
  status: 'passed' | 'abnormal';
  formatDate: (value?: string | null) => string;
}>();
const emit = defineEmits<{ detail: [row: AttendanceCheckDetail] }>();
const openCell = ref<{ employee: string; day: string }>();
const administrativeEmployees = computed(() =>
  reconciliationAdministrativeEmployees(props.periodRows ?? props.rows, props.shifts),
);
const scrollRegion = ref<HTMLDivElement>();
const detailWidth = ref<number>();
watch(scrollRegion, (region, _previous, onCleanup) => {
  if (!region) return;
  const measure = () => { detailWidth.value = region.clientWidth; };
  measure();
  const observer = new ResizeObserver(measure);
  observer.observe(region);
  onCleanup(() => observer.disconnect());
});
const page = ref(1);
const pageSize = 25;
const weekdays = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const title = computed(() => `Lịch đối soát tháng ${String(props.month).padStart(2, '0')}/${props.year}`);

const matrix = computed(() => {
  const month = new Set(monthDates(props.year, props.month));
  const dates = new Set(month);
  const employees = new Map<string, {
    row: AttendanceCheckDetail;
    days: Map<string, AttendanceCheckDetail[]>;
  }>();
  for (const row of props.rows) {
    const key = row.maNhanVien;
    const day = row.ngayChamCong?.slice(0, 10) ?? '';
    dates.add(day);
    let employee = employees.get(key);
    if (!employee) {
      employee = { row, days: new Map() };
      employees.set(key, employee);
    }
    const records = employee.days.get(day);
    if (records) records.push(row);
    else employee.days.set(day, [row]);
  }
  const sortedDates = [...dates].filter(Boolean).sort();
  if (dates.has('')) sortedDates.push('');
  const columns = sortedDates.map((day) => ({
    day,
    label: month.has(day) ? day.slice(-2) : props.formatDate(day).slice(0, 5),
    weekday: weekdays[new Date(day + 'T12:00:00Z').getUTCDay()],
  }));
  return { columns, employees: [...employees] };
});

const pageCount = computed(() => Math.ceil(matrix.value.employees.length / pageSize));
const currentPage = computed(() => Math.min(page.value, Math.max(1, pageCount.value)));
const visibleEmployees = computed(() =>
  matrix.value.employees.slice((currentPage.value - 1) * pageSize, currentPage.value * pageSize),
);
const selected = computed(() => {
  const cell = openCell.value;
  if (!cell) return undefined;
  const employee = visibleEmployees.value.find(([key]) => key === cell.employee)?.[1];
  const rows = employee?.days.get(cell.day);
  return rows?.length ? { ...cell, rows } : undefined;
});

async function toggle(employee: string, day: string) {
  if (openCell.value?.employee === employee && openCell.value.day === day) {
    openCell.value = undefined;
    return;
  }
  openCell.value = { employee, day };
  await nextTick();

  const region = scrollRegion.value;
  const detail = region?.querySelector('.recon-matrix-detail');
  if (!region || !detail) return;
  detailWidth.value = region.clientWidth;
  const bounds = detail.getBoundingClientRect();
  const visibleBottom = region.getBoundingClientRect().top + region.clientHeight;
  region.scrollTop += Math.max(0, Math.min(bounds.bottom, bounds.top + 140) - visibleBottom);
}

function changePage(nextPage: number) {
  openCell.value = undefined;
  page.value = nextPage;
}

function cellLabel(rows: AttendanceCheckDetail[], weekend: boolean) {
  const symbols = new Set(rows.map((row) => {
    const symbol = reconciliationShiftSymbol(row.maCa, weekend, props.shifts);
    if (symbol) return symbol;
    const warning = row.maLoi?.trim() || row.maCanhBao?.trim();
    if (weekend && (row.congDat === true || row.congDat === 1) && !warning && administrativeEmployees.value.has(row.maNhanVien))
      return 'OFF';
    if (row.bangChamCongNgayId == null) return '-';
    return props.status === 'abnormal' ? warning || 'Bất thường' : '-';
  }));
  if (symbols.size > 1) symbols.delete('-');
  return [...symbols].join(' / ');
}
</script>

<template>
  <div
    class="recon-calendar"
    :class="'is-' + status"
  >
    <header class="recon-calendar-heading">
      <h3>{{ title }}</h3>
      <p v-if="rows.length">
        Cuộn ngang để xem các ngày. Chọn ô công để mở chi tiết.
      </p>
      <p v-else>
        {{ status === 'passed' ? 'Không có công đạt theo bộ lọc hiện tại.' : 'Không có công bất thường theo bộ lọc hiện tại.' }}
      </p>
    </header>

    <div
      v-if="rows.length"
      ref="scrollRegion"
      class="recon-matrix-scroll"
      role="region"
      aria-label="Bảng lịch đối soát theo nhân viên, cuộn ngang để xem các ngày"
      tabindex="0"
    >
      <table
        class="recon-matrix"
        :aria-label="title"
      >
        <colgroup>
          <col class="recon-matrix-code">
          <col class="recon-matrix-department">
          <col class="recon-matrix-position">
          <col
            v-for="{ day } in matrix.columns"
            :key="day"
            class="recon-matrix-day"
          >
        </colgroup>
        <thead>
          <tr>
            <th
              class="recon-matrix-employee"
              scope="col"
            >
              Mã nhân viên
            </th>
            <th scope="col">
              Bộ phận
            </th>
            <th scope="col">
              Chức vụ
            </th>
            <th
              v-for="{ day, label, weekday } in matrix.columns"
              :key="day"
              scope="col"
              class="recon-matrix-date"
              :class="{ 'is-weekend': weekday === 'CN' || weekday === 'T7' }"
            >
              <time
                v-if="weekday"
                :datetime="day"
              >{{ label }}</time>
              <span v-else>—</span>
              <small v-if="weekday">{{ weekday }}</small>
              <small v-else>Chưa rõ ngày</small>
            </th>
          </tr>
        </thead>
        <tbody>
          <template
            v-for="[key, employee] in visibleEmployees"
            :key="key"
          >
            <tr>
              <th
                class="recon-matrix-employee"
                scope="row"
              >
                <strong>{{ key || '—' }}</strong>
                <small v-if="employee.row.hoTen">{{ employee.row.hoTen }}</small>
              </th>
              <td>{{ employee.row.tenBoPhan || employee.row.maBoPhan || '—' }}</td>
              <td>{{ positions.get(key) || '—' }}</td>
              <td
                v-for="{ day, weekday } in matrix.columns"
                :key="day"
                class="recon-matrix-cell"
              >
                <button
                  v-if="employee.days.has(day)"
                  class="recon-matrix-button"
                  :data-symbol="cellLabel(employee.days.get(day)!, weekday === 'T7' || weekday === 'CN')"
                  type="button"
                  :aria-expanded="selected?.employee === key && selected?.day === day"
                  :aria-label="(key || employee.row.hoTen) + ', ' + (day ? formatDate(day) : 'chưa rõ ngày') + ', ' + cellLabel(employee.days.get(day)!, weekday === 'T7' || weekday === 'CN')"
                  @click="toggle(key, day)"
                >
                  {{ cellLabel(employee.days.get(day)!, weekday === 'T7' || weekday === 'CN') }}
                </button>
                <span
                  v-else
                  class="recon-matrix-empty"
                >-</span>
              </td>
            </tr>
            <tr v-if="selected?.employee === key">
              <td
                class="recon-matrix-expanded"
                :colspan="matrix.columns.length + 3"
              >
                <div
                  class="recon-matrix-detail"
                  :style="{ width: detailWidth === undefined ? undefined : detailWidth + 'px' }"
                >
                  <ReconciliationDayDetails
                    :key="selected.day"
                    :day-label="selected.day ? formatDate(selected.day) : 'Chưa rõ ngày'"
                    :rows="selected.rows"
                    :format-date="formatDate"
                    @detail="emit('detail', $event)"
                  />
                </div>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>

    <nav
      v-if="pageCount > 1"
      class="recon-matrix-pages"
      aria-label="Trang nhân viên"
    >
      <button
        type="button"
        :disabled="currentPage === 1"
        @click="changePage(currentPage - 1)"
      >
        Trang trước
      </button>
      <span>Trang {{ currentPage }} / {{ pageCount }}</span>
      <button
        type="button"
        :disabled="currentPage === pageCount"
        @click="changePage(currentPage + 1)"
      >
        Trang sau
      </button>
    </nav>
  </div>
</template>

<style scoped>
.recon-calendar {
  --calendar-ink: #17614a;
  --calendar-fill: #eaf7ef;
  --calendar-line: #b9dfcb;
  min-width: 0;
}
.recon-calendar.is-abnormal {
  --calendar-ink: #204e96;
  --calendar-fill: #eaf2ff;
  --calendar-line: #c1d5f5;
}
.recon-calendar-heading {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 6px 16px;
  margin-bottom: 12px;
}
.recon-calendar h3 {
  margin: 0;
  font-size: 17px;
}
.recon-calendar-heading p {
  color: var(--rc-muted);
  font-size: 14px;
}
.recon-matrix-scroll {
  container-type: inline-size;
  max-width: 100%;
  max-height: min(65vh, 640px);
  overflow: auto;
  border: 1px solid var(--rc-border);
  border-radius: 10px;
}
.recon-matrix {
  width: max-content;
  min-width: 100%;
  table-layout: fixed;
  border-collapse: separate;
  border-spacing: 0;
  text-align: left;
  font-size: 14px;
}
.recon-matrix-code {
  width: 142px;
}
.recon-matrix-department,
.recon-matrix-position {
  width: 144px;
}
.recon-matrix-day {
  width: 68px;
}
.recon-matrix th,
.recon-matrix td {
  padding: 9px;
  border-bottom: 1px solid var(--rc-border);
  border-inline-end: 1px solid var(--rc-border);
  background: var(--rc-bg);
  overflow-wrap: anywhere;
}
.recon-matrix thead th {
  position: sticky;
  top: 0;
  z-index: 2;
  background: var(--rc-soft);
  line-height: 1.25;
}
.recon-matrix .recon-matrix-employee {
  position: sticky;
  inset-inline-start: 0;
  z-index: 1;
  box-shadow: 1px 0 var(--rc-border);
}
.recon-matrix thead .recon-matrix-employee {
  z-index: 3;
}
.recon-matrix-employee small,
.recon-matrix-date small {
  display: block;
  margin-top: 3px;
  color: var(--rc-muted);
  font-size: 12px;
  font-weight: 500;
}
.recon-matrix-date,
.recon-matrix-cell {
  text-align: center;
}
.recon-matrix-date.is-weekend {
  color: var(--calendar-ink);
}
.recon-matrix .recon-matrix-cell {
  padding: 5px;
}
.recon-matrix-button {
  width: 100%;
  min-height: 38px;
  padding: 3px;
  border: 1px solid var(--calendar-line);
  border-radius: 6px;
  background: var(--calendar-fill);
  color: var(--calendar-ink);
  font: inherit;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  overflow-wrap: anywhere;
}
.recon-matrix-button:hover,
.recon-matrix-button[aria-expanded='true'] {
  border-color: var(--calendar-ink);
}
.recon-matrix-button[aria-expanded='true'] {
  background: var(--calendar-ink);
  color: white;
}
.recon-matrix-button:focus-visible {
  outline: 2px solid var(--calendar-ink);
  outline-offset: 1px;
}
.recon-matrix-button[data-symbol='-'][aria-expanded='false'] {
  border-color: transparent;
  background: transparent;
}
.recon-matrix-empty,
.recon-matrix-button[data-symbol='-'][aria-expanded='false'] {
  color: var(--rc-muted);
}
.recon-matrix .recon-matrix-expanded {
  padding: 0;
  background: var(--calendar-fill);
}
.recon-matrix-detail {
  position: sticky;
  inset-inline-start: 0;
  width: 100cqw;
  padding: 8px;
}
.recon-matrix-pages {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
  font-size: 14px;
}
.recon-matrix-pages button {
  min-height: 36px;
  padding: 4px 9px;
  border: 1px solid var(--calendar-line);
  border-radius: 6px;
  background: var(--calendar-fill);
  color: var(--calendar-ink);
  font: inherit;
  cursor: pointer;
}
.recon-matrix-pages button:disabled {
  opacity: 0.55;
  cursor: default;
}
@container (max-width: 400px) {
  .recon-matrix-code {
    width: 103px;
  }
  .recon-matrix-department,
  .recon-matrix-position {
    width: 115px;
  }
}
</style>
