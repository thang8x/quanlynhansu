<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import Dialog from 'primevue/dialog';
import AppButton from '@/components/common/AppButton.vue';
import { useToast } from '@/composables/useToast';
import {
  approveScheduleAssignmentsForWeek,
  getScheduleAssignments,
} from '@/services/modules/schedule-assignment.service';
import type {
  ScheduleDepartment,
  ScheduleDepartmentGroup,
} from '@/services/modules/schedule-shift.service';
import { scheduleRange } from '@/utils/schedule-range';
import { getApiErrorMessage } from '@/utils/error-message';
import type { Assignment } from '@/types/schedule';
import '../schedule-dialog.css';

interface ApprovalEmployee {
  code: string;
  departmentCode: string;
}

const props = defineProps<{
  anchor: string;
  departments: ScheduleDepartmentGroup[];
  employees: ApprovalEmployee[];
  disabled?: boolean;
}>();
const emit = defineEmits<{
  approved: [];
  busy: [boolean];
}>();
const toast = useToast();
const visible = ref(false);
const confirmationVisible = ref(false);
const loading = ref(false);
const saving = ref(false);
const error = ref('');
const assignments = ref<Assignment[]>([]);
const selectedDepartment = ref<ScheduleDepartment>();
let request = 0;

const week = computed(() => scheduleRange(props.anchor, 'week'));
const activeDepartments = computed(
  () => props.departments.find((group) => group.type === 'ROTATING')?.departments || [],
);
const cards = computed(() => {
  const activeEmployeeCodes = new Set(props.employees.map((employee) => employee.code));
  return activeDepartments.value
    .filter((department) => {
      const alreadyApproved = assignments.value.some(
        (assignment) =>
          assignment.departmentCode === department.code &&
          assignment.date >= week.value.from &&
          assignment.date <= week.value.to &&
          assignment.locked,
      );
      return !alreadyApproved;
    })
    .map((department) => {
      const employeeCodes = new Set(
        props.employees
          .filter((employee) => employee.departmentCode === department.code)
          .map((employee) => employee.code),
      );
      const assigned = new Set(
        assignments.value
          .filter(
            (assignment) =>
              assignment.departmentCode === department.code &&
              assignment.date >= week.value.from &&
              assignment.date <= week.value.to &&
              assignment.scheduleType === 'ROTATING' &&
              activeEmployeeCodes.has(assignment.employeeId),
          )
          .map((assignment) => assignment.employeeId),
      );
      return {
        department,
        assigned: assigned.size,
        total: employeeCodes.size,
      };
    });
});
const selectedCard = computed(() =>
  cards.value.find((card) => card.department.code === selectedDepartment.value?.code),
);
const confirmationMessage = computed(() =>
  selectedCard.value && selectedCard.value.assigned === selectedCard.value.total
    ? 'Bạn có đồng ý duyệt bảng phân công ca này không'
    : 'Bộ phận phân công ca chưa đủ nhân viên',
);
const isIncomplete = computed(
  () => !!selectedCard.value && selectedCard.value.assigned < selectedCard.value.total,
);

async function load() {
  const current = ++request;
  const range = week.value;
  loading.value = true;
  error.value = '';
  try {
    const result = await getScheduleAssignments(range.from, range.to);
    if (current === request) assignments.value = result.assignments;
  } catch (cause) {
    if (current === request) error.value = getApiErrorMessage(cause);
  } finally {
    if (current === request) loading.value = false;
  }
}
function open() {
  if (props.disabled || saving.value) return;
  visible.value = true;
  void load();
}
function closeConfirmation() {
  if (saving.value) return;
  confirmationVisible.value = false;
  selectedDepartment.value = undefined;
}
async function confirmApproval() {
  const department = selectedDepartment.value;
  if (!department || !selectedCard.value || saving.value || props.disabled) return;
  saving.value = true;
  emit('busy', true);
  error.value = '';
  try {
    const result = await approveScheduleAssignmentsForWeek(week.value.from, department.code);
    toast.success(result.message || 'Duyệt chốt lịch phân ca thành công.');
    confirmationVisible.value = false;
    visible.value = false;
    selectedDepartment.value = undefined;
    emit('approved');
  } catch (cause) {
    error.value = getApiErrorMessage(cause);
    toast.error(cause);
  } finally {
    saving.value = false;
    emit('busy', false);
  }
}
watch(
  () => props.anchor,
  () => {
    if (visible.value) {
      confirmationVisible.value = false;
      selectedDepartment.value = undefined;
      void load();
    }
  },
);
</script>

<template>
  <button
    type="button"
    class="weekly-approval-button"
    :disabled="disabled"
    @click="open"
  >
    Duyệt chốt lịch phân ca
  </button>
  <Dialog
    v-model:visible="visible"
    modal
    class="schedule-dialog"
    header="Duyệt chốt lịch phân ca"
    :style="{ width: '680px', maxWidth: '95vw' }"
    @hide="request++"
  >
    <div class="schedule-dialog-body">
      <p class="schedule-dialog-summary">
        Tuần {{ week.from }} – {{ week.to }} · Chọn bộ phận chưa chốt ca để duyệt.
      </p>
      <p
        v-if="loading"
        role="status"
      >
        Đang tải trạng thái phân ca…
      </p>
      <p
        v-if="error"
        class="schedule-dialog-message error"
        role="alert"
      >
        {{ error }}
      </p>
      <div
        v-if="!loading && !error"
        class="weekly-approval-cards"
      >
        <article
          v-for="card in cards"
          :key="card.department.code"
          class="weekly-approval-card"
        >
          <div>
            <h3>{{ card.department.name }}</h3>
            <p>
              Nhân viên đã phân ca
              <strong>{{ card.assigned }} / {{ card.total }}</strong>
            </p>
            <small
              v-if="card.assigned < card.total"
              class="weekly-approval-warning"
            >Chưa đủ nhân viên</small>
          </div>
          <AppButton
            type="button"
            label="Duyệt chốt"
            :disabled="saving"
            @click="
              selectedDepartment = card.department;
              confirmationVisible = true;
            "
          />
        </article>
        <p
          v-if="!cards.length"
          class="schedule-dialog-message"
        >
          Không còn bộ phận xoay ca nào cần chốt trong tuần này.
        </p>
      </div>
    </div>
    <template #footer>
      <AppButton
        type="button"
        label="Đóng"
        severity="secondary"
        outlined
        :disabled="saving"
        @click="visible = false"
      />
    </template>
  </Dialog>
  <Dialog
    v-model:visible="confirmationVisible"
    modal
    class="schedule-dialog"
    :header="isIncomplete ? 'Cảnh báo' : 'Xác nhận duyệt'"
    :style="{ width: '440px', maxWidth: '95vw' }"
    :closable="!saving"
    :close-on-escape="!saving"
    @hide="!saving && (selectedDepartment = undefined)"
  >
    <p
      class="schedule-dialog-message"
      :class="isIncomplete ? 'warning' : 'confirmation'"
      role="alert"
    >
      {{ confirmationMessage }}
      <template v-if="isIncomplete && selectedCard">
        ({{ selectedCard.assigned }} / {{ selectedCard.total }} nhân viên).
      </template>
    </p>
    <p
      v-if="error"
      class="schedule-dialog-message error"
      role="alert"
    >
      {{ error }}
    </p>
    <template #footer>
      <AppButton
        type="button"
        :label="isIncomplete ? 'OK' : 'Đồng ý'"
        :disabled="saving"
        @click="confirmApproval"
      />
      <AppButton
        type="button"
        label="Hủy"
        severity="secondary"
        outlined
        :disabled="saving"
        @click="closeConfirmation"
      />
    </template>
  </Dialog>
</template>

<style scoped>
.weekly-approval-button {
  padding: 9px 14px;
  border: 1px solid #bfdbfe;
  border-radius: 6px;
  color: #1d4ed8;
  background: #eff6ff;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}
.weekly-approval-button:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}
.weekly-approval-cards {
  display: grid;
  gap: 12px;
  max-height: 55vh;
  overflow: auto;
}
.weekly-approval-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 16px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #fff;
}
.weekly-approval-card h3,
.weekly-approval-card p {
  margin: 0 0 6px;
}
.weekly-approval-warning {
  color: #b45309;
}
.schedule-dialog-message.warning {
  color: #92400e;
}
</style>
