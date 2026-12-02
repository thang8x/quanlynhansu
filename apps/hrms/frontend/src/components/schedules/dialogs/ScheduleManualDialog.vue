<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { onBeforeRouteLeave } from 'vue-router';
import { useI18n } from 'vue-i18n';
import Dialog from 'primevue/dialog';
import AppButton from '@/components/common/AppButton.vue';
import { usePermission } from '@/composables/usePermission';
import { useToast } from '@/composables/useToast';
import { employeeService } from '@/services/modules/employee.service';
import { getScheduleAssignments } from '@/services/modules/schedule-assignment.service';
import {
  getDepartmentShifts,
  type ScheduleDepartment,
} from '@/services/modules/schedule-shift.service';
import {
  saveManualAssignments,
  type ManualAssignmentInput,
} from '@/services/modules/schedule-manual.service';
import {
  eightHourEnd,
  flexibleManualShift,
  manualDayOffShift,
  manualCells,
  manualPayload,
  manualWeek,
  manualWorkingDayCount,
  setManualWeekShift,
  type ManualCell,
} from '@/utils/schedule-manual';
import { systemToday } from '@/utils/schedule-date';
import { getApiErrorMessage } from '@/utils/error-message';
import type { Shift } from '@/types/schedule';
import '../schedule-dialog.css';
import './schedule-manual.css';

const props = defineProps<{
  departments: ScheduleDepartment[];
  departmentCode: string;
  anchor: string;
  disabled?: boolean;
  weekLocked?: boolean;
}>();
const emit = defineEmits<{ saved: [anchor: string]; busy: [boolean] }>();
const { t, te, locale } = useI18n();
const permission = usePermission();
const toast = useToast();
const visible = ref(false),
  loading = ref(false),
  saving = ref(false),
  error = ref('');
const department = ref(''),
  weekAnchor = ref(''),
  search = ref('');
const cells = ref<ManualCell[]>([]),
  shifts = ref<Shift[]>([]);
const confirmation = ref<ManualAssignmentInput[] | null>(null);
const discardAction = ref<(() => void) | null>(null);
const flexible = ref<{ cell: ManualCell; shift: Shift } | null>(null);
const customStart = ref('08:00');
const customEnd = computed(() => eightHourEnd(customStart.value));
const days = computed(() => manualWeek(weekAnchor.value));
const changes = computed(() => cells.value.filter((cell) => cell.dirty));
const dirty = computed(() => changes.value.length > 0);
const newCount = computed(() => changes.value.filter((cell) => !cell.original).length);
const rows = computed(() => {
  const needle = search.value.trim().toLocaleLowerCase();
  const result: { employee: ManualCell['employee']; cells: ManualCell[] }[] = [];
  for (let index = 0; index < cells.value.length; index += 7) {
    const week = cells.value.slice(index, index + 7);
    const employee = week[0].employee;
    if (!needle || `${employee.code} ${employee.name}`.toLocaleLowerCase().includes(needle))
      result.push({ employee, cells: week });
  }
  return result;
});
const totalEmployees = computed(() => cells.value.length / 7);
const locked = computed(
  () =>
    loading.value ||
    saving.value ||
    !!props.weekLocked ||
    !!confirmation.value ||
    !!flexible.value ||
    !!discardAction.value,
);
const dayLabel = (value: string, weekday = false) =>
  new Intl.DateTimeFormat(
    locale.value,
    weekday
      ? { weekday: 'short', timeZone: 'UTC' }
      : { day: '2-digit', month: '2-digit', timeZone: 'UTC' },
  ).format(new Date(value + 'T12:00:00Z'));
const message = (value: unknown) => {
  const text = value instanceof Error ? value.message : getApiErrorMessage(value);
  return text.startsWith('scheduleManual.')
    ? t(text)
    : te(`scheduleManual.apiErrors.${text}`)
      ? t(`scheduleManual.apiErrors.${text}`)
      : getApiErrorMessage(value);
};
let request = 0;
async function load() {
  const current = ++request;
  cells.value = [];
  shifts.value = [];
  error.value = '';
  if (!department.value || days.value.length !== 7) return;
  loading.value = true;
  try {
    const code = department.value;
    const [employees, calendar, options] = await Promise.all([
      employeeService.list(null),
      getScheduleAssignments(days.value[0], days.value[6], code),
      getDepartmentShifts(code, 'ROTATING'),
    ]);
    if (current !== request || !visible.value) return;
    const roster = employees
      .filter((item) => String(item.maBoPhan || '').trim() === code)
      .map((item) => ({
        code: item.maNhanVien,
        name: String(item.hoTen || [item.ho, item.tenDem, item.ten].filter(Boolean).join(' ')),
        departmentCode: code,
        positionCode: item.maChucVu == null ? null : String(item.maChucVu),
      }));
    cells.value = manualCells(roster, days.value, calendar.assignments, systemToday());
    shifts.value = options.filter(
      (shift) => shift.active && (shift.workType !== '0' || manualDayOffShift(shift)),
    );
  } catch (e) {
    if (current === request) error.value = message(e);
  } finally {
    if (current === request) loading.value = false;
  }
}
function open() {
  if (props.disabled || props.weekLocked || !permission.can('schedules', 'manual')) return;
  department.value = props.departmentCode;
  weekAnchor.value = props.anchor || systemToday();
  search.value = '';
  visible.value = true;
  emit('busy', true);
  void load();
}
function afterDiscard(action: () => void) {
  if (locked.value) return;
  if (dirty.value) discardAction.value = action;
  else action();
}
function close() {
  if (saving.value || confirmation.value || flexible.value || discardAction.value) return;
  const dismiss = () => {
    ++request;
    loading.value = false;
    visible.value = false;
    cells.value = [];
    emit('busy', false);
  };
  if (dirty.value) discardAction.value = dismiss;
  else dismiss();
}
watch(
  () => props.weekLocked,
  (value) => {
    if (!value || saving.value) return;
    ++request;
    loading.value = false;
    visible.value = false;
    cells.value = [];
    confirmation.value = null;
    flexible.value = null;
    discardAction.value = null;
    emit('busy', false);
  },
);
function changeDepartment(value: string, element?: HTMLSelectElement) {
  if (element) element.value = department.value;
  afterDiscard(() => {
    department.value = value;
    void load();
  });
}
function changeWeek(value: string, element?: HTMLInputElement) {
  if (element) element.value = weekAnchor.value;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !manualWeek(value).length) return;
  afterDiscard(() => {
    weekAnchor.value = value;
    void load();
  });
}
function moveWeek(direction: number) {
  const next = new Date(days.value[0] + 'T12:00:00Z');
  next.setUTCDate(next.getUTCDate() + direction * 7);
  changeWeek(next.toISOString().slice(0, 10));
}
function selectShift(cell: ManualCell, value: string, element: HTMLSelectElement) {
  // Restore the controlled selection while the custom-time dialog is pending/cancelled.
  element.value = cell.shiftId;
  if (locked.value || cell.blocked || !permission.can('schedules', 'manual')) return;
  const shift = shifts.value.find((option) => option.id === value);
  if (shift && flexibleManualShift(shift)) {
    customStart.value = cell.startTime || '08:00';
    flexible.value = { cell, shift };
  } else {
    try {
      setManualWeekShift(
        cells.value.filter((item) => item.employee.code === cell.employee.code),
        cell,
        shift,
        shifts.value,
      );
      error.value = '';
    } catch (e) {
      error.value = message(e);
    }
  }
}
function applyFlexible() {
  if (!flexible.value || !customEnd.value) return;
  try {
    const { cell, shift } = flexible.value;
    setManualWeekShift(
      cells.value.filter((item) => item.employee.code === cell.employee.code),
      cell,
      shift,
      shifts.value,
      customStart.value,
    );
    flexible.value = null;
    error.value = '';
  } catch (e) {
    error.value = message(e);
  }
}
function restore(cell: ManualCell) {
  if (locked.value) return;
  const original = cell.original;
  const originalShift = original
    ? shifts.value.find((shift) => shift.id === original.shiftId) || {
        id: original.shiftId,
        code: original.shiftSymbol || original.shiftId,
        name: original.shiftName || original.shiftId,
        scheduleType: original.scheduleType,
        startTime: original.startTime || '',
        endTime: original.endTime || '',
        crossDay: !!original.crossDay,
        displayColor: '#2563eb',
        active: true,
      }
    : undefined;
  try {
    setManualWeekShift(
      cells.value.filter((item) => item.employee.code === cell.employee.code),
      cell,
      originalShift,
      shifts.value,
      original?.startTime || undefined,
    );
    error.value = '';
  } catch (e) {
    error.value = message(e);
  }
}
function review() {
  if (locked.value || !dirty.value || !permission.can('schedules', 'manual')) return;
  if (changes.value.some((cell) => cell.date < systemToday())) {
    error.value = t('scheduleManual.errors.past');
    return;
  }
  try {
    confirmation.value = manualPayload(cells.value);
  } catch (e) {
    error.value = message(e);
  }
}
async function save() {
  if (
    saving.value ||
    props.weekLocked ||
    !confirmation.value?.length ||
    !permission.can('schedules', 'manual')
  )
    return;
  if (confirmation.value.some((row) => row.ngayLamViec < systemToday())) {
    confirmation.value = null;
    error.value = t('scheduleManual.errors.past');
    return;
  }
  saving.value = true;
  error.value = '';
  try {
    const result = await saveManualAssignments(confirmation.value);
    // A successful mutation is never offered for resubmission, even if the reload fails.
    confirmation.value = null;
    cells.value = [];
    toast.success(
      t('scheduleManual.saved', {
        created: result.soThemMoi,
        updated: result.soCapNhat,
        total: result.tongSo,
      }),
    );
    emit('saved', days.value[0]);
    await load();
  } catch (e) {
    confirmation.value = null;
    error.value = message(e);
  } finally {
    saving.value = false;
  }
}
function unload(event: BeforeUnloadEvent) {
  if (visible.value && (dirty.value || saving.value)) event.preventDefault();
}
if (typeof window !== 'undefined') window.addEventListener('beforeunload', unload);
onBeforeRouteLeave(
  () =>
    !visible.value ||
    (!saving.value && (!dirty.value || window.confirm(t('scheduleManual.discardBody')))),
);
watch(
  () => permission.can('schedules', 'manual'),
  (allowed) => {
    if (!allowed && !saving.value) {
      ++request;
      visible.value = false;
      cells.value = [];
      emit('busy', false);
    }
  },
);
onBeforeUnmount(() => {
  ++request;
  if (typeof window !== 'undefined') window.removeEventListener('beforeunload', unload);
  if (visible.value) emit('busy', false);
});
</script>

<template>
  <AppButton
    :label="t('scheduleManual.open')"
    icon="pi pi-table"
    :disabled="disabled"
    @click="open"
  />
  <Dialog
    :visible="visible"
    modal
    :header="t('scheduleManual.title')"
    class="schedule-dialog manual-schedule-dialog"
    :closable="!saving"
    :close-on-escape="!saving && !confirmation && !flexible && !discardAction"
    :dismissable-mask="false"
    :style="{ width: '1440px', maxWidth: '97vw' }"
    @update:visible="!$event && close()"
  >
    <div class="manual-schedule">
      <p class="manual-intro">{{ t('scheduleManual.intro') }}</p>
      <div class="manual-controls">
        <label
          >{{ t('scheduleManual.department') }}
          <select
            :value="department"
            :disabled="locked"
            @change="
              changeDepartment(
                ($event.target as HTMLSelectElement).value,
                $event.target as HTMLSelectElement,
              )
            "
          >
            <option value="" disabled>{{ t('scheduleManual.chooseDepartment') }}</option>
            <option v-for="item in departments" :key="item.code" :value="item.code">
              {{ item.name }} ({{ item.code }})
            </option>
          </select>
        </label>
        <div class="manual-week-nav">
          <button
            type="button"
            :aria-label="t('scheduleManual.previousWeek')"
            :disabled="locked"
            @click="moveWeek(-1)"
          >
            <i class="pi pi-chevron-left" aria-hidden="true" />
          </button>
          <label
            >{{ t('scheduleManual.week')
            }}<input
              type="date"
              :value="weekAnchor"
              :disabled="locked"
              @change="
                changeWeek(
                  ($event.target as HTMLInputElement).value,
                  $event.target as HTMLInputElement,
                )
              "
          /></label>
          <button
            type="button"
            :aria-label="t('scheduleManual.nextWeek')"
            :disabled="locked"
            @click="moveWeek(1)"
          >
            <i class="pi pi-chevron-right" aria-hidden="true" />
          </button>
        </div>
        <label class="manual-search"
          >{{ t('scheduleManual.search')
          }}<input
            v-model="search"
            type="search"
            :placeholder="t('scheduleManual.searchPlaceholder')"
            :disabled="locked"
        /></label>
      </div>
      <div class="manual-summary" aria-live="polite">
        <span>{{ t('scheduleManual.employees', { count: totalEmployees }) }}</span>
        <strong v-if="days.length">{{ dayLabel(days[0]) }} – {{ dayLabel(days[6]) }}</strong>
        <span class="manual-changes">{{
          t('scheduleManual.changes', { count: changes.length })
        }}</span>
      </div>
      <div v-if="error" class="manual-error" role="alert">
        {{ error
        }}<button v-if="!cells.length && !loading" type="button" :disabled="saving" @click="load">
          {{ t('scheduleManual.retry') }}
        </button>
      </div>
      <div v-if="loading" class="manual-state" role="status">
        <i class="pi pi-spin pi-spinner" aria-hidden="true" />{{ t('scheduleManual.loading') }}
      </div>
      <div v-else-if="!department" class="manual-state">
        {{ t('scheduleManual.chooseDepartment') }}
      </div>
      <div
        v-else-if="!error || cells.length"
        class="manual-grid-wrap"
        tabindex="0"
        role="region"
        :aria-label="t('scheduleManual.gridLabel')"
      >
        <table class="manual-grid">
          <caption class="manual-sr-only">
            {{
              t('scheduleManual.gridLabel')
            }}
          </caption>
          <thead>
            <tr>
              <th scope="col" class="manual-employee">{{ t('scheduleManual.employee') }}</th>
              <th
                v-for="day in days"
                :key="day"
                scope="col"
                :class="{ 'manual-weekend': [0, 6].includes(new Date(day).getUTCDay()) }"
              >
                <span>{{ dayLabel(day, true) }}</span
                ><strong>{{ dayLabel(day) }}</strong>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in rows" :key="row.employee.code">
              <th scope="row" class="manual-employee">
                <strong>{{ row.employee.name }}</strong
                ><small>{{ row.employee.code }}</small
                ><span
                  class="manual-day-count"
                  :class="{
                    'manual-day-count-full': manualWorkingDayCount(row.cells, shifts) === 6,
                    'manual-day-count-over': manualWorkingDayCount(row.cells, shifts) > 6,
                  }"
                >
                  {{ manualWorkingDayCount(row.cells, shifts) }}/6 ngày làm
                </span>
              </th>
              <td
                v-for="cell in row.cells"
                :key="cell.date"
                :class="{
                  'manual-dirty': cell.dirty,
                  'manual-blocked': cell.blocked,
                  'manual-weekend': [0, 6].includes(new Date(cell.date).getUTCDay()),
                }"
              >
                <select
                  :value="cell.shiftId"
                  :disabled="locked || cell.blocked"
                  :aria-label="`${row.employee.name} · ${dayLabel(cell.date)}`"
                  @change="
                    selectShift(
                      cell,
                      ($event.target as HTMLSelectElement).value,
                      $event.target as HTMLSelectElement,
                    )
                  "
                >
                  <option value="" :disabled="!!cell.original">
                    {{ t('scheduleManual.emptyCell') }}
                  </option>
                  <option
                    v-if="cell.original && !shifts.some((s) => s.id === cell.original?.shiftId)"
                    :value="cell.original.shiftId"
                    disabled
                  >
                    {{ cell.original.shiftSymbol || cell.original.shiftId }}
                  </option>
                  <option v-for="shift in shifts" :key="shift.id" :value="shift.id">
                    {{
                      manualDayOffShift(shift)
                        ? t('scheduleManual.dayOff')
                        : `${shift.code} · ${shift.name || shift.id}`
                    }}
                  </option>
                </select>
                <div class="manual-cell-time">
                  <span
                    >{{ cell.startTime && cell.endTime ? `${cell.startTime}–${cell.endTime}` : '—'
                    }}<small v-if="cell.crossDay"> {{ t('scheduleManual.nextDay') }}</small></span
                  >
                  <button
                    v-if="
                      cell.shiftId &&
                      shifts.some((s) => s.id === cell.shiftId && flexibleManualShift(s)) &&
                      !cell.blocked
                    "
                    type="button"
                    :disabled="locked"
                    :aria-label="
                      t('scheduleManual.editTime') +
                      ' · ' +
                      row.employee.name +
                      ' · ' +
                      dayLabel(cell.date)
                    "
                    @click="
                      flexible = { cell, shift: shifts.find((s) => s.id === cell.shiftId)! };
                      customStart = cell.startTime || '08:00';
                    "
                  >
                    <i class="pi pi-clock" aria-hidden="true" />
                  </button>
                </div>
                <div class="manual-cell-state">
                  <small>{{
                    cell.dirty
                      ? t('scheduleManual.changed')
                      : cell.blocked
                        ? t('scheduleManual.readonly')
                        : cell.original
                          ? t('scheduleManual.existing')
                          : t('scheduleManual.unassigned')
                  }}</small
                  ><button
                    v-if="cell.dirty"
                    type="button"
                    :disabled="locked"
                    @click="restore(cell)"
                  >
                    {{ t('scheduleManual.undo') }}
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="!rows.length">
              <td colspan="8" class="manual-state">{{ t('scheduleManual.noEmployees') }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="manual-footnote">
        <i class="pi pi-info-circle" aria-hidden="true" />{{ t('scheduleManual.note') }}
      </p>
    </div>
    <template #footer
      ><div class="manual-footer">
        <span>{{
          t('scheduleManual.saveSummary', { created: newCount, updated: changes.length - newCount })
        }}</span>
        <div>
          <AppButton
            :label="t('scheduleManual.close')"
            severity="secondary"
            outlined
            :disabled="saving || !!confirmation || !!flexible || !!discardAction"
            @click="close"
          />
          <AppButton
            :label="t('scheduleManual.review')"
            icon="pi pi-check"
            :disabled="locked || !dirty || (!!error && !cells.length)"
            @click="review"
          />
        </div></div
    ></template>
  </Dialog>
  <Dialog
    :visible="!!flexible"
    modal
    :header="t('scheduleManual.flexTitle')"
    class="schedule-dialog"
    :style="{ width: '430px', maxWidth: '95vw' }"
    @update:visible="!$event && (flexible = null)"
  >
    <form class="manual-time-form" @submit.prevent="applyFlexible">
      <p>{{ flexible?.cell.employee.name }} · {{ flexible?.cell.date }}</p>
      <label
        >{{ t('scheduleManual.start') }}<input v-model="customStart" type="time" required
      /></label>
      <label>{{ t('scheduleManual.end') }}<input :value="customEnd" type="time" disabled /></label>
      <p>
        {{ t('scheduleManual.eightHours') }}
        <strong v-if="customEnd && customEnd < customStart">{{
          t('scheduleManual.nextDay')
        }}</strong>
      </p>
      <div class="manual-time-actions">
        <AppButton
          :label="t('scheduleManual.cancel')"
          severity="secondary"
          outlined
          @click="flexible = null"
        /><AppButton type="submit" :label="t('scheduleManual.apply')" :disabled="!customEnd" />
      </div>
    </form>
  </Dialog>
  <Dialog
    :visible="!!confirmation"
    modal
    :header="t('scheduleManual.confirmTitle')"
    class="schedule-dialog"
    :closable="!saving"
    :close-on-escape="!saving"
    :style="{ width: '560px', maxWidth: '95vw' }"
    @update:visible="!$event && !saving && (confirmation = null)"
  >
    <p>{{ t('scheduleManual.confirmBody', { count: confirmation?.length || 0 }) }}</p>
    <p>
      {{ departments.find((d) => d.code === department)?.name }} · {{ days[0] }} – {{ days[6] }}
    </p>
    <p>
      {{
        t('scheduleManual.saveSummary', { created: newCount, updated: changes.length - newCount })
      }}
    </p>
    <template #footer
      ><AppButton
        :label="t('scheduleManual.back')"
        severity="secondary"
        outlined
        :disabled="saving"
        @click="confirmation = null" /><AppButton
        :label="t('scheduleManual.confirmSave')"
        icon="pi pi-save"
        :loading="saving"
        :disabled="saving"
        @click="save"
    /></template>
  </Dialog>
  <Dialog
    :visible="!!discardAction"
    modal
    :header="t('scheduleManual.discardTitle')"
    class="schedule-dialog"
    :style="{ width: '460px', maxWidth: '95vw' }"
    @update:visible="!$event && (discardAction = null)"
  >
    <p>{{ t('scheduleManual.discardBody') }}</p>
    <template #footer
      ><AppButton
        :label="t('scheduleManual.continueEditing')"
        severity="secondary"
        outlined
        @click="discardAction = null" /><AppButton
        :label="t('scheduleManual.discard')"
        severity="danger"
        @click="
          discardAction?.();
          discardAction = null;
        "
    /></template>
  </Dialog>
</template>
