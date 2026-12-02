<script setup lang="ts">
import { getApiErrorMessage } from '@/utils/error-message';
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { getScheduleAssignments } from '@/services/modules/schedule-assignment.service';
import { scheduleRange } from '@/utils/schedule-range';
import { systemToday, isPastScheduleDate } from '@/utils/schedule-date';
import type { Assignment } from '@/types/schedule';
import type { ScheduleDepartment } from '@/services/modules/schedule-shift.service';

const props = defineProps<{
  employees: { code: string; name: string; department?: unknown; position?: unknown }[];
  departments: ScheduleDepartment[];
  canEdit: boolean;
}>();

const anchor = ref(systemToday());
const view = ref<'week' | 'month'>('week');
const department = ref('');
const search = ref('');
const assignments = ref<Assignment[]>([]);
const loading = ref(false);
const error = ref('');
const selectionError = ref('');
const reason = ref('');
const source = ref<Assignment>();
const target = ref<Assignment>();
const activeDropId = ref('');
const draggedAssignmentId = ref('');
let suppressClickUntil = 0;
let sequence = 0;

const range = computed(() => scheduleRange(anchor.value || systemToday(), view.value));
const selectedDepartmentCode = computed(
  () => props.departments.find((d) => d.name === department.value)?.code || null,
);
const dates = computed(() => {
  const result: string[] = [];
  const date = new Date(range.value.from + 'T12:00:00Z');
  while (date.toISOString().slice(0, 10) <= range.value.to) {
    result.push(date.toISOString().slice(0, 10));
    date.setUTCDate(date.getUTCDate() + 1);
  }
  return result;
});
const calendarCells = computed<Array<string | null>>(() => {
  if (view.value === 'week') return dates.value;
  const firstDay = new Date(dates.value[0] + 'T12:00:00').getDay();
  const cells: Array<string | null> = [
    ...Array((firstDay + 6) % 7).fill(null),
    ...dates.value,
  ];
  while (cells.length % 7) cells.push(null);
  return cells;
});
const roster = computed(() =>
  props.employees.filter(
    (employee) =>
      (!department.value || employee.department === department.value) &&
      (employee.code + ' ' + employee.name)
        .toLocaleLowerCase()
        .includes(search.value.toLocaleLowerCase()),
  ),
);
const rosterCodes = computed(() => new Set(roster.value.map((employee) => employee.code)));

async function load() {
  const request = ++sequence;
  loading.value = true;
  error.value = '';
  assignments.value = [];
  try {
    const result = await getScheduleAssignments(
      range.value.from,
      range.value.to,
      selectedDepartmentCode.value,
    );
    if (request === sequence) assignments.value = result.assignments;
  } catch (cause) {
    if (request === sequence) error.value = getApiErrorMessage(cause);
  } finally {
    if (request === sequence) loading.value = false;
  }
}

watch([range, selectedDepartmentCode], load, { immediate: true });
watch([range, department, search], () => {
  clearSelection();
});
onBeforeUnmount(() => {
  ++sequence;
});

function move(amount: number) {
  const date = new Date(anchor.value + 'T12:00:00Z');
  if (view.value === 'month') {
    date.setUTCDate(1);
    date.setUTCMonth(date.getUTCMonth() + amount);
  } else {
    date.setUTCDate(date.getUTCDate() + amount * 7);
  }
  anchor.value = date.toISOString().slice(0, 10);
}

function assignmentsForDate(date: string) {
  return assignments.value
    .filter((assignment) => assignment.date === date && rosterCodes.value.has(assignment.employeeId))
    .sort((left, right) => {
      const byTime = (left.startTime || '').localeCompare(right.startTime || '');
      return byTime || employeeName(left).localeCompare(employeeName(right), 'vi');
    });
}

function employeeName(assignment: Assignment) {
  return (
    assignment.employeeName ||
    props.employees.find((employee) => employee.code === assignment.employeeId)?.name ||
    assignment.employeeId
  );
}

function isDayOff(assignment: Assignment) {
  return (
    assignment.status === 'OFF' ||
    [assignment.shiftId, assignment.shiftSymbol].some((code) =>
      /^(DO(?:0+)?|OFF)$/i.test(code?.trim() || ''),
    )
  );
}

function isEligible(assignment: Assignment) {
  return (
    assignment.status === 'SCHEDULED' &&
    assignment.leaveTypeId == null &&
    !isDayOff(assignment) &&
    assignment.locked !== true
  );
}

function eligibilityLabel(assignment: Assignment) {
  if (assignment.locked) return 'Đã khóa';
  if (assignment.leaveTypeId != null || assignment.status === 'LEAVE')
    return 'Nghỉ phép · Không thể đổi';
  if (isDayOff(assignment)) return 'Ngày nghỉ · Không thể đổi';
  if (assignment.status !== 'SCHEDULED') return 'Không thể đổi ca';
  return 'Có thể chọn';
}

function canSelectAssignment(assignment: Assignment) {
  return props.canEdit && !loading.value && isEligible(assignment);
}

function isValidTarget(from: Assignment, to: Assignment) {
  return (
    from.id !== to.id &&
    from.employeeId !== to.employeeId &&
    !!from.departmentCode &&
    !!to.departmentCode &&
    from.departmentCode === to.departmentCode &&
    isEligible(to)
  );
}

function invalidTargetMessage(from: Assignment, to: Assignment) {
  if (from.employeeId === to.employeeId) return 'Ca đích phải thuộc một nhân viên khác.';
  if (!from.departmentCode || !to.departmentCode)
    return 'Không thể xác định phòng ban của cả hai ca để kiểm tra phạm vi hoán đổi.';
  if (from.departmentCode !== to.departmentCode)
    return 'Phase 1 chỉ hỗ trợ hoán đổi giữa nhân viên cùng phòng ban.';
  if (!isEligible(to)) return eligibilityLabel(to);
  return 'Vui lòng chọn một ca khác.';
}

function selectAssignment(assignment: Assignment) {
  if (Date.now() < suppressClickUntil) return;
  selectionError.value = '';
  if (!props.canEdit) {
    selectionError.value = 'Bạn không có quyền chọn ca để hoán đổi.';
    return;
  }
  if (!isEligible(assignment)) {
    selectionError.value = eligibilityLabel(assignment);
    return;
  }
  if (!source.value || source.value.id === assignment.id) {
    if (source.value?.id === assignment.id) clearSelection();
    else {
      source.value = assignment;
      target.value = undefined;
    }
    return;
  }
  if (isValidTarget(source.value, assignment)) {
    target.value = assignment;
    return;
  }
  if (source.value.employeeId === assignment.employeeId) {
    source.value = assignment;
    target.value = undefined;
    selectionError.value = 'Chọn một ca của nhân viên khác trong cùng phòng ban.';
    return;
  }
  selectionError.value = invalidTargetMessage(source.value, assignment);
}

function clearSelection() {
  source.value = undefined;
  target.value = undefined;
  selectionError.value = '';
  reason.value = '';
  activeDropId.value = '';
}

function onDragStart(event: DragEvent, assignment: Assignment) {
  if (!canSelectAssignment(assignment)) {
    event.preventDefault();
    return;
  }
  source.value = assignment;
  target.value = undefined;
  selectionError.value = '';
  draggedAssignmentId.value = assignment.id;
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', assignment.id);
  }
}

function onDragOver(event: DragEvent, assignment: Assignment) {
  const from = source.value;
  if (!from || !isValidTarget(from, assignment)) return;
  event.preventDefault();
  if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
  activeDropId.value = assignment.id;
}

function onDrop(event: DragEvent, assignment: Assignment) {
  const from = source.value;
  if (!from) return;
  if (isValidTarget(from, assignment)) {
    event.preventDefault();
    target.value = assignment;
    selectionError.value = '';
    suppressClickUntil = Date.now() + 500;
  } else if (from.id !== assignment.id) {
    selectionError.value = invalidTargetMessage(from, assignment);
  }
  activeDropId.value = '';
  draggedAssignmentId.value = '';
}

function onDragEnd() {
  draggedAssignmentId.value = '';
  activeDropId.value = '';
}
</script>

<template>
  <section
    class="action-calendar"
    :class="{ 'month-view': view === 'month' }"
  >
    <header class="calendar-header">
      <div class="calendar-heading">
        <span
          class="calendar-heading-icon"
          aria-hidden="true"
        >
          <i class="pi pi-arrow-right-arrow-left" />
        </span>
        <div>
          <h2>Hoán đổi ca</h2>
          <span class="calendar-subtitle">
            {{ roster.length }} nhân viên · Lịch {{ view === 'month' ? 'tháng' : 'tuần' }}
          </span>
        </div>
      </div>
      <RouterLink
        class="calendar-back"
        to="/schedules/assign"
      >
        <i
          class="pi pi-arrow-left"
          aria-hidden="true"
        />Quay về lịch phân công
      </RouterLink>
    </header>

    <div class="calendar-controls">
      <div class="control-field">
        <span class="control-label">Thời gian</span>
        <div class="date-navigation">
          <button
            type="button"
            class="calendar-nav-button"
            aria-label="Xem kỳ trước"
            @click="move(-1)"
          >
            <i
              class="pi pi-chevron-left"
              aria-hidden="true"
            />
          </button>
          <input
            v-model="anchor"
            class="control-input calendar-date"
            type="date"
            aria-label="Ngày xem lịch"
          >
          <button
            type="button"
            class="calendar-nav-button"
            aria-label="Xem kỳ sau"
            @click="move(1)"
          >
            <i
              class="pi pi-chevron-right"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
      <label class="control-field">
        <span class="control-label">Chế độ xem</span>
        <select
          v-model="view"
          class="control-input"
        >
          <option value="week">Lịch tuần</option>
          <option value="month">Lịch tháng</option>
        </select>
      </label>
      <label class="control-field department-control">
        <span class="control-label">Phòng ban</span>
        <select
          v-model="department"
          class="control-input"
        >
          <option value="">Tất cả phòng ban</option>
          <option
            v-for="item in departments"
            :key="item.code"
            :value="item.name"
          >
            {{ item.name }}
          </option>
        </select>
      </label>
      <label class="control-field search-control">
        <span class="control-label">Nhân viên</span>
        <span class="search-input-wrap">
          <i
            class="pi pi-search"
            aria-hidden="true"
          />
          <input
            v-model="search"
            class="control-input"
            placeholder="Tìm mã hoặc họ tên"
          >
        </span>
      </label>
      <button
        type="button"
        class="calendar-reload"
        :disabled="loading"
        @click="load"
      >
        <i
          :class="loading ? 'pi pi-spin pi-spinner' : 'pi pi-refresh'"
          aria-hidden="true"
        />
        Tải lại
      </button>
    </div>

    <div class="calendar-hint">
      <i
        class="pi pi-info-circle"
        aria-hidden="true"
      />
      Chọn ca hiện tại, sau đó chọn ca của nhân viên cùng phòng ban; hoặc kéo ca hiện tại sang ca
      muốn đổi. Hai ca sẽ được xem trước trước khi gửi yêu cầu.
    </div>
    <p
      v-if="!canEdit"
      class="permission-note"
    >
      Bạn không có quyền điều chỉnh lịch.
    </p>
    <p
      v-if="loading"
      role="status"
      class="loading-note"
    >
      Đang tải lịch phân công…
    </p>
    <p
      v-if="error"
      role="alert"
      class="error"
    >
      {{ error }}
    </p>
    <p
      v-if="selectionError"
      role="alert"
      class="error selection-error"
    >
      {{ selectionError }}
    </p>

    <div class="calendar-scroll">
      <div
        class="calendar-grid"
        :class="view === 'week' ? 'week-grid' : 'month-grid'"
        role="grid"
        :aria-label="view === 'week' ? 'Lịch hoán đổi theo tuần' : 'Lịch hoán đổi theo tháng'"
      >
        <div
          v-for="(date, index) in calendarCells"
          :key="date || `empty-${index}`"
          class="day-column"
          :class="{
            'empty-day': !date,
            'past-day': date && isPastScheduleDate(date),
            'today-day': date === systemToday(),
          }"
          role="row"
        >
          <template v-if="date">
            <header class="day-heading">
              <span class="day-name">
                {{ new Date(date + 'T12:00:00').toLocaleDateString('vi-VN', { weekday: 'long' }) }}
              </span>
              <strong>{{ date.slice(8) }}/{{ date.slice(5, 7) }}</strong>
            </header>
            <div class="day-assignments">
              <button
                v-for="assignment in assignmentsForDate(date)"
                :key="assignment.id"
                type="button"
                class="assignment-card"
                :class="{
                  eligible: isEligible(assignment),
                  selected: source?.id === assignment.id,
                  target: target?.id === assignment.id,
                  'drop-target': activeDropId === assignment.id,
                  'drag-source': draggedAssignmentId === assignment.id,
                  unavailable: !isEligible(assignment),
                }"
                :disabled="!canSelectAssignment(assignment)"
                :draggable="canSelectAssignment(assignment)"
                :aria-pressed="source?.id === assignment.id || target?.id === assignment.id"
                :aria-label="`${assignment.shiftName || assignment.shiftSymbol || assignment.shiftId}, ${employeeName(assignment)}, ${eligibilityLabel(assignment)}`"
                :title="eligibilityLabel(assignment)"
                @click="selectAssignment(assignment)"
                @dragstart="onDragStart($event, assignment)"
                @dragover="onDragOver($event, assignment)"
                @drop="onDrop($event, assignment)"
                @dragend="onDragEnd"
              >
                <span class="assignment-shift">
                  {{ assignment.shiftName || assignment.shiftSymbol || assignment.shiftId }}
                </span>
                <span class="assignment-time">
                  {{ assignment.startTime || '—' }}–{{ assignment.endTime || '—'
                  }}{{ assignment.crossDay ? ' (+1)' : '' }}
                </span>
                <span class="assignment-employee">{{ employeeName(assignment) }}</span>
                <span class="assignment-code">
                  {{ assignment.employeeId }}
                  <template v-if="assignment.departmentCode">
                    · {{ assignment.departmentCode }}
                  </template>
                </span>
                <span
                  class="assignment-status"
                  :class="isEligible(assignment) ? 'status-available' : 'status-unavailable'"
                >
                  {{ eligibilityLabel(assignment) }}
                </span>
              </button>
              <p
                v-if="!assignmentsForDate(date).length"
                class="empty-day-note"
              >
                {{ view === 'week' ? 'Không có ca trong ngày' : '—' }}
              </p>
            </div>
          </template>
        </div>
      </div>
      <p
        v-if="!roster.length"
        class="empty-state"
      >
        Không tìm thấy nhân viên phù hợp.
      </p>
      <p
        v-else-if="!loading && !error && !assignments.length"
        class="empty-state"
      >
        Chưa có phân công ca trong khoảng thời gian này.
      </p>
    </div>

    <section
      v-if="source"
      class="exchange-preview"
      aria-live="polite"
    >
      <div class="preview-heading">
        <div>
          <span class="preview-eyebrow">Xem trước hoán đổi</span>
          <h3>{{ target ? 'Kiểm tra hai ca trước khi gửi' : 'Ca hiện tại đã được chọn' }}</h3>
        </div>
        <button
          type="button"
          class="clear-selection"
          @click="clearSelection"
        >
          <i
            class="pi pi-times"
            aria-hidden="true"
          /> Hủy lựa chọn
        </button>
      </div>
      <div class="preview-pair">
        <article class="preview-card source-preview">
          <span class="preview-label">Ca hiện tại</span>
          <strong>{{ employeeName(source) }}</strong>
          <span>{{ source.employeeId }} · {{ source.departmentCode }}</span>
          <span>
            {{ source.date.split('-').reverse().join('/') }} ·
            {{ source.shiftName || source.shiftSymbol || source.shiftId }}
          </span>
          <span>{{ source.startTime || '—' }}–{{ source.endTime || '—' }}</span>
        </article>
        <span
          class="preview-arrow"
          aria-hidden="true"
        >
          <i class="pi pi-arrow-right-arrow-left" />
        </span>
        <article
          v-if="target"
          class="preview-card target-preview"
        >
          <span class="preview-label">Ca muốn đổi</span>
          <strong>{{ employeeName(target) }}</strong>
          <span>{{ target.employeeId }} · {{ target.departmentCode }}</span>
          <span>
            {{ target.date.split('-').reverse().join('/') }} ·
            {{ target.shiftName || target.shiftSymbol || target.shiftId }}
          </span>
          <span>{{ target.startTime || '—' }}–{{ target.endTime || '—' }}</span>
        </article>
        <article
          v-else
          class="preview-card target-placeholder"
        >
          <span class="preview-label">Ca muốn đổi</span>
          <strong>Chưa chọn ca đích</strong>
          <span>Chọn hoặc kéo một thẻ ca của nhân viên khác trong cùng phòng ban.</span>
        </article>
      </div>
      <label class="reason-field">
        <span>Lý do hoán đổi</span>
        <textarea
          v-model="reason"
          rows="2"
          placeholder="Nhập lý do để người duyệt xem xét"
          :disabled="!target"
        />
      </label>
      <div
        class="api-notice"
        role="status"
      >
        <i
          class="pi pi-clock"
          aria-hidden="true"
        />
        <span>
          Giao diện gửi yêu cầu đang chờ API tạo/duyệt từ hệ thống. Hiện tại chưa gửi hoặc thay đổi
          lịch ca.
        </span>
      </div>
      <button
        class="submit-request"
        type="button"
        disabled
        :title="target ? 'Chưa có API tạo yêu cầu hoán đổi' : 'Hãy chọn ca đích trước'"
      >
        <i
          class="pi pi-lock"
          aria-hidden="true"
        />
        Gửi yêu cầu hoán đổi
      </button>
    </section>
  </section>
</template>

<style scoped>
.action-calendar {
  min-width: 0;
  padding: 18px;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
}
.calendar-header,
.calendar-heading,
.calendar-back,
.calendar-controls,
.date-navigation,
.calendar-hint,
.preview-heading {
  display: flex;
  align-items: center;
}
.calendar-header {
  justify-content: space-between;
  gap: 16px;
  padding-bottom: 18px;
  border-bottom: 1px solid #e2e8f0;
  margin-bottom: 18px;
}
.calendar-heading {
  gap: 12px;
  min-width: 0;
}
.calendar-heading-icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  flex: 0 0 44px;
  border-radius: 12px;
  color: #2563eb;
  background: #eff6ff;
  font-size: 19px;
}
.calendar-heading h2 {
  margin: 0 0 5px;
  color: #0f172a;
  font-size: 20px;
  line-height: 1.3;
}
.calendar-subtitle,
.control-label,
.assignment-code,
.preview-card > span:not(.preview-label) {
  color: #64748b;
}
.calendar-subtitle {
  font-size: 12px;
}
.calendar-back {
  gap: 8px;
  flex-shrink: 0;
  padding: 10px 12px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #fff;
  color: #475569;
  font-size: 13px;
  text-decoration: none;
}
.calendar-back:hover {
  color: #1d4ed8;
  background: #eff6ff;
  border-color: #bfdbfe;
}
.calendar-controls {
  display: grid;
  grid-template-columns: minmax(230px, 1.2fr) minmax(130px, 0.65fr) minmax(155px, 0.9fr) minmax(190px, 1.2fr) auto;
  align-items: end;
  gap: 12px;
  padding: 14px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #f8fafc;
}
.control-field {
  display: flex;
  flex-direction: column;
  gap: 7px;
  min-width: 0;
  margin: 0;
}
.control-label {
  font-size: 12px;
  font-weight: 600;
}
.control-input {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  height: 40px;
  padding: 8px 11px;
  border: 1px solid #cbd5e1;
  border-radius: 7px;
  background: #fff;
  color: #334155;
  font: inherit;
  font-size: 13px;
}
.date-navigation {
  gap: 6px;
  min-width: 0;
}
.calendar-date {
  flex: 1;
  width: 0;
}
.calendar-nav-button,
.calendar-reload {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  border: 1px solid #cbd5e1;
  border-radius: 7px;
  background: #fff;
  color: #334155;
}
.calendar-nav-button {
  flex: 0 0 36px;
  width: 36px;
  padding: 0;
}
.calendar-reload {
  gap: 8px;
  padding: 0 14px;
  white-space: nowrap;
  font-size: 13px;
}
.calendar-reload:hover:not(:disabled),
.calendar-nav-button:hover {
  color: #1d4ed8;
  background: #eff6ff;
  border-color: #93c5fd;
}
.calendar-reload:disabled {
  opacity: 0.6;
  cursor: wait;
}
.control-input:focus,
.calendar-nav-button:focus-visible,
.calendar-reload:focus-visible,
.assignment-card:focus-visible,
.clear-selection:focus-visible {
  outline: 2px solid #93c5fd;
  outline-offset: 2px;
}
.search-input-wrap {
  position: relative;
  display: block;
  min-width: 0;
}
.search-input-wrap > i {
  position: absolute;
  top: 50%;
  left: 12px;
  transform: translateY(-50%);
  color: #94a3b8;
  font-size: 13px;
  pointer-events: none;
}
.search-input-wrap .control-input {
  padding-left: 34px;
}
.calendar-hint {
  gap: 9px;
  margin: 14px 0;
  padding: 11px 13px;
  border: 1px solid #dbeafe;
  border-radius: 8px;
  color: #334155;
  background: #eff6ff;
  font-size: 13px;
  line-height: 1.55;
}
.calendar-hint i {
  flex: 0 0 auto;
  color: #2563eb;
}
.permission-note,
.loading-note,
.error,
.empty-state {
  margin: 12px 0;
  font-size: 13px;
}
.permission-note {
  color: #64748b;
}
.loading-note {
  color: #475569;
}
.error {
  color: #b42318;
}
.selection-error {
  padding: 10px 12px;
  border: 1px solid #fecaca;
  border-radius: 8px;
  background: #fef2f2;
}
.calendar-scroll {
  overflow: auto;
  max-height: 72vh;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  overscroll-behavior: contain;
}
.calendar-grid {
  display: grid;
  min-width: 100%;
  background: #f8fafc;
}
.week-grid {
  grid-template-columns: repeat(7, minmax(205px, 1fr));
  min-width: 1435px;
}
.month-grid {
  grid-template-columns: repeat(7, minmax(150px, 1fr));
  min-width: 1050px;
}
.day-column {
  min-width: 0;
  min-height: 150px;
  background: #fff;
  border-right: 1px solid #e2e8f0;
  border-bottom: 1px solid #e2e8f0;
}
.week-grid .day-column {
  min-height: 320px;
}
.empty-day {
  min-height: 0;
  background: #f8fafc;
}
.past-day {
  background: #f8fafc;
}
.today-day .day-heading {
  color: #1d4ed8;
  background: #eff6ff;
}
.day-heading {
  position: sticky;
  top: 0;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 44px;
  padding: 8px 10px;
  border-bottom: 1px solid #e2e8f0;
  background: #f1f5f9;
}
.day-heading strong {
  color: #0f172a;
  font-size: 14px;
}
.day-name {
  overflow: hidden;
  color: #475569;
  font-size: 12px;
  text-overflow: ellipsis;
  text-transform: capitalize;
  white-space: nowrap;
}
.day-assignments {
  display: grid;
  align-content: start;
  gap: 8px;
  min-height: 105px;
  padding: 8px;
}
.assignment-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 3px;
  width: 100%;
  min-width: 0;
  padding: 9px;
  border: 1px solid #cbd5e1;
  border-left: 4px solid #94a3b8;
  border-radius: 8px;
  text-align: left;
  background: #fff;
  color: #334155;
  cursor: pointer;
  transition:
    border-color 120ms ease,
    box-shadow 120ms ease,
    transform 120ms ease;
}
.assignment-card.eligible {
  border-color: #bfdbfe;
  border-left-color: #3b82f6;
  background: #f8fbff;
}
.assignment-card.eligible:hover:not(:disabled) {
  border-color: #60a5fa;
  box-shadow: 0 3px 10px rgb(37 99 235 / 10%);
  transform: translateY(-1px);
}
.assignment-card:disabled {
  cursor: not-allowed;
}
.assignment-card.unavailable {
  border-left-color: #cbd5e1;
  color: #64748b;
  background: #f8fafc;
}
.assignment-card.selected,
.assignment-card.target {
  border-color: #2563eb;
  border-left-color: #1d4ed8;
  box-shadow: 0 0 0 2px rgb(37 99 235 / 15%);
  background: #eff6ff;
}
.assignment-card.target {
  border-color: #059669;
  border-left-color: #059669;
  box-shadow: 0 0 0 2px rgb(5 150 105 / 15%);
  background: #ecfdf5;
}
.assignment-card.drop-target {
  outline: 2px dashed #2563eb;
  outline-offset: 2px;
}
.assignment-card.drag-source {
  opacity: 0.5;
}
.assignment-shift {
  color: #0f172a;
  font-size: 13px;
  font-weight: 700;
}
.assignment-time,
.assignment-employee {
  color: #334155;
  font-size: 12px;
}
.assignment-employee {
  margin-top: 3px;
  font-size: 13px;
  font-weight: 600;
}
.assignment-code {
  font-size: 11px;
}
.assignment-status {
  margin-top: 4px;
  padding: 3px 6px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 600;
}
.status-available {
  color: #166534;
  background: #dcfce7;
}
.status-unavailable {
  color: #64748b;
  background: #e2e8f0;
}
.empty-day-note {
  margin: 8px 2px;
  color: #94a3b8;
  font-size: 11px;
  text-align: center;
}
.empty-state {
  padding: 18px;
  color: #64748b;
  text-align: center;
}
.exchange-preview {
  display: grid;
  gap: 14px;
  margin-top: 16px;
  padding: 16px;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  background: #fff;
}
.preview-heading {
  justify-content: space-between;
  gap: 12px;
}
.preview-eyebrow,
.preview-label {
  color: #64748b;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.preview-heading h3 {
  margin: 4px 0 0;
  color: #0f172a;
  font-size: 16px;
}
.clear-selection {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 10px;
  border: 1px solid #cbd5e1;
  border-radius: 7px;
  background: #fff;
  color: #475569;
  font-size: 12px;
  cursor: pointer;
}
.clear-selection:hover {
  color: #b42318;
  border-color: #fca5a5;
  background: #fff7f7;
}
.preview-pair {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 40px minmax(0, 1fr);
  align-items: center;
  gap: 10px;
}
.preview-card {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
  min-height: 105px;
  padding: 12px;
  border: 1px solid #dbeafe;
  border-radius: 8px;
  background: #f8fbff;
  font-size: 12px;
}
.preview-card strong {
  color: #0f172a;
  font-size: 14px;
}
.target-preview {
  border-color: #a7f3d0;
  background: #f0fdf4;
}
.target-placeholder {
  border-style: dashed;
  background: #f8fafc;
}
.preview-arrow {
  color: #64748b;
  text-align: center;
}
.reason-field {
  display: grid;
  gap: 6px;
  color: #334155;
  font-size: 12px;
  font-weight: 600;
}
.reason-field textarea {
  box-sizing: border-box;
  width: 100%;
  resize: vertical;
  padding: 9px 10px;
  border: 1px solid #cbd5e1;
  border-radius: 7px;
  color: #334155;
  font: inherit;
  font-weight: 400;
}
.reason-field textarea:disabled {
  background: #f8fafc;
  cursor: not-allowed;
}
.api-notice {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  padding: 10px 12px;
  border: 1px solid #fde68a;
  border-radius: 8px;
  color: #854d0e;
  background: #fffbeb;
  font-size: 12px;
  line-height: 1.5;
}
.api-notice i {
  flex: 0 0 auto;
  margin-top: 2px;
}
.submit-request {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  justify-self: end;
  gap: 8px;
  min-height: 40px;
  padding: 0 14px;
  border: 1px solid #cbd5e1;
  border-radius: 7px;
  color: #64748b;
  background: #e2e8f0;
  font-size: 13px;
  font-weight: 600;
  cursor: not-allowed;
}
@media (max-width: 1100px) {
  .calendar-controls {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .search-control {
    grid-column: span 2;
  }
}
@media (max-width: 640px) {
  .action-calendar {
    padding: 14px;
  }
  .calendar-header {
    align-items: flex-start;
    flex-direction: column;
    gap: 12px;
  }
  .calendar-controls {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    padding: 11px;
  }
  .calendar-controls .control-field:first-child,
  .department-control,
  .search-control {
    grid-column: 1 / -1;
  }
  .calendar-reload {
    grid-column: 2;
    grid-row: 2;
  }
  .preview-pair {
    grid-template-columns: 1fr;
  }
  .preview-arrow {
    transform: rotate(90deg);
  }
  .submit-request {
    justify-self: stretch;
  }
}
</style>
