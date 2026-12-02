<script setup lang="ts">
import { getApiErrorMessage } from '@/utils/error-message';
import { computed, ref } from 'vue';
import { employeeStatusLabels } from '@/constants/employee';
import { useDecisionDirectory } from './useDecisionDirectory';
import { useDecisionTypes } from './useDecisionTypes';
import MultiSelect from 'primevue/multiselect';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import AppButton from '@/components/common/AppButton.vue';
import AppDatePicker from '@/components/common/AppDatePicker.vue';
import AppDialog from '@/components/common/AppDialog.vue';
import DecisionPage from './DecisionPage.vue';
import DecisionSalaryEditor from './DecisionSalaryEditor.vue';
import DecisionChangesTable from './DecisionChangesTable.vue';
import DecisionDocumentPreview from './DecisionDocumentPreview.vue';
import { useDecisionWizard } from './useDecisionWizard';
import { employeeDecisionService as service } from '@/services/modules/employee-decision.service';
import { clone, decisionMoney, incomeDelta } from './decision-domain';
const {
  draft,
  errors,
  step,
  activeEmployee,
  activeChange,
  editable,
  loading,
  saving,
  go: wizardGo,
  select,
  save: wizardSave,
  submit: wizardSubmit,
} = useDecisionWizard();
const steps = [
  'Thông tin QĐ',
  'Phạm vi áp dụng',
  'Chọn nhân viên',
  'Nội dung điều chỉnh',
  'Xem trước QĐ',
  'Gửi phê duyệt',
];
const tabs = ['A. Thông tin công tác', 'B. Điều chỉnh lương'];
const activeTab = ref(0),
  search = ref(''),
  groupVisible = ref(false),
  groupFields = ref<string[]>([]),
  previewVisible = ref(false);
const directory = useDecisionDirectory(
  draft,
  () => activeChange.value?.after.department || '',
  () => editable.value,
);
const {
  departmentNames: departmentCatalog,
  positionNames: positionCatalog,
  targetPositionNames,
  loading: directoryLoading,
  error: directoryError,
  targetLoading,
  targetError,
} = directory;
const typeCatalog = useDecisionTypes(draft, () => editable.value);
const {
  options: decisionTypes,
  selectedCode: decisionType,
  loading: typesLoading,
  error: typesError,
  available: typesAvailable,
} = typeCatalog;
function prepareType() {
  const issue = typeCatalog.commitSelection();
  if (issue) {
    errors.value = [issue];
    return false;
  }
  return true;
}
function save() {
  if (prepareType()) return wizardSave();
}
function submit() {
  if (prepareType()) wizardSubmit();
}
function go(target: number) {
  if (target > step.value && editable.value && !prepareType()) return;
  wizardGo(target);
}
const people = computed(() =>
  directory.employees.value.filter((employee) => {
    const doc = draft.value;
    return (
      doc &&
      (!doc.positions.length || doc.positions.includes(employee.snapshot.position)) &&
      (!doc.employeeState || doc.employeeState === employee.state) &&
      (!search.value ||
        (employee.id + ' ' + employee.name)
          .toLocaleLowerCase('vi')
          .includes(search.value.toLocaleLowerCase('vi')))
    );
  }),
);
function scopeChanged() {
  if (draft.value && editable.value)
    draft.value.selectionMethod = draft.value.scope === 'departments' ? 'B' : 'N';
}
function chooseEmployee(id: string, selected: boolean) {
  const employee = directory.employees.value.find((row) => row.id === id);
  if (selected && !employee) return;
  select(id, selected, employee);
}
function changeDepartment(value: string) {
  if (!activeChange.value || !editable.value) return;
  activeChange.value.after.department = value;
  activeChange.value.after.position = '';
}
const dateValue = (value: string) => (value ? new Date(value + 'T00:00:00') : null);
function calendar(value: unknown) {
  if (!(value instanceof Date) || Number.isNaN(value.getTime())) return '';
  return [
    value.getFullYear(),
    String(value.getMonth() + 1).padStart(2, '0'),
    String(value.getDate()).padStart(2, '0'),
  ].join('-');
}
function date(key: 'date' | 'effectiveDate', value: unknown) {
  if (draft.value && editable.value) {
    const previous = draft.value[key];
    draft.value[key] = calendar(value);
    if (key === 'effectiveDate')
      for (const change of draft.value.changes) {
        if (change.effectiveDate === previous) change.effectiveDate = draft.value[key];
        for (const row of change.salaryDetails || [])
          if (row.ngayBatDau === previous) row.ngayBatDau = draft.value[key];
        for (const row of change.appointmentDetails || [])
          if (row.ngayHieuLuc === previous) row.ngayHieuLuc = draft.value[key];
      }
  }
}
function selectAll() {
  if (!editable.value) return;
  for (const employee of people.value) chooseEmployee(employee.id, true);
}
function applyGroup() {
  if (!draft.value || !activeChange.value || !editable.value || !groupFields.value.length) return;
  const source = clone(activeChange.value);
  if (
    groupFields.value.includes('position') &&
    !groupFields.value.includes('department') &&
    draft.value.changes.some((row) => row.after.department !== source.after.department)
  ) {
    errors.value = ['Chỉ áp dụng chung chức danh cho cùng bộ phận. Hãy chọn cả bộ phận mới.'];
    return;
  }
  for (const row of draft.value.changes) {
    if (groupFields.value.includes('department')) {
      row.after.department = source.after.department;
      row.after.position = '';
    }
    if (groupFields.value.includes('position')) row.after.position = source.after.position;
    if (groupFields.value.includes('jobType')) {
      row.jobChangeType = source.jobChangeType;
      if (row.jobChangeType === 'M') row.after.position = '';
    }
    if (groupFields.value.includes('date')) row.effectiveDate = source.effectiveDate;
  }
  groupVisible.value = false;
}
</script>
<template>
  <DecisionPage
    title="Wizard Tạo Quyết định Nhân sự"
    screen="Tạo / chỉnh sửa quyết định"
    subtitle="Một quyết định có thể áp dụng cho nhiều nhân viên với nhiều nội dung điều chỉnh khác nhau."
  >
    <template #actions
      ><AppButton unstyled class="ed-secondary" :disabled="!editable" @click="save()"
        >Lưu bản nháp</AppButton
      ></template
    >
    <p v-if="loading || saving" role="status" class="ed-note">
      {{ saving ? 'Đang lưu quyết định...' : 'Đang mở quyết định...' }}
    </p>
    <div v-if="errors.length" class="ed-error" role="alert">
      <p v-for="error in errors" :key="error">{{ getApiErrorMessage(error) }}</p>
    </div>
    <p v-if="draft && !editable" class="ed-note mb-4">
      Hồ sơ hoặc vai trò hiện tại chỉ được xem. Bản đã trình/ban hành không thể sửa trực tiếp.
    </p>
    <div v-if="directoryError" class="ed-error" role="alert">
      {{ getApiErrorMessage(directoryError) }}
      <AppButton label="Tải lại danh mục" @click="directory.refresh" />
    </div>
    <p v-if="directoryLoading" role="status" class="ed-note">Đang tải bộ phận và nhân viên...</p>
    <div v-if="draft" class="ed-stack decision-wizard">
      <nav class="ed-stepper" aria-label="Sáu bước lập quyết định">
        <button
          v-for="(label, index) in steps"
          :key="label"
          :aria-current="step === index + 1 ? 'step' : undefined"
          @click="go(index + 1)"
        >
          <span class="ed-step-number">{{ index + 1 }}</span
          ><span>Bước {{ index + 1 }}<br />{{ label }}</span>
        </button>
      </nav>
      <section v-if="step === 1" class="ed-card">
        <h2 class="font-headline text-headline-md mb-4">Bước 1 — Thông tin chung của Quyết định</h2>
        <div class="ed-form-grid decision-information">
          <label class="ed-field decision-code"
            >Số quyết định<input :value="draft.code" placeholder="Cấp khi lưu" readonly /></label
          ><label class="ed-field decision-type"
            >Loại quyết định *<select
              v-model="decisionType"
              :disabled="!editable || !typesAvailable"
              aria-label="Loại quyết định"
            >
              <option value="" disabled>Chọn một loại quyết định</option>
              <option v-for="item in decisionTypes" :key="item.code" :value="item.code">
                {{ item.name }}
              </option>
            </select>
            <small v-if="typesLoading" role="status">Đang tải loại quyết định...</small>
            <small v-else-if="typesError" role="alert">{{ getApiErrorMessage(typesError) }}</small>
            <small v-else-if="!decisionTypes.length"
              >Chưa có loại quyết định thuộc phân loại 09.</small
            >
            <small v-else-if="draft.types.length && !decisionType"
              >Loại đã lưu: {{ draft.types.join(', ') }}. Vui lòng chọn lại từ danh mục hiện
              tại.</small
            > </label
          ><label class="ed-field decision-date"
            >Ngày quyết định *<AppDatePicker
              :model-value="dateValue(draft.date)"
              date-format="dd/mm/yy"
              show-icon
              :disabled="!editable"
              @update:model-value="date('date', $event)" /></label
          ><label class="ed-field decision-date"
            >Ngày hiệu lực *<AppDatePicker
              :model-value="dateValue(draft.effectiveDate)"
              date-format="dd/mm/yy"
              show-icon
              :disabled="!editable"
              @update:model-value="date('effectiveDate', $event)" /></label
          ><label class="ed-field full"
            >Tên quyết định *<input
              v-model="draft.title"
              maxlength="250"
              :disabled="!editable" /></label
          ><label class="ed-field full"
            >Lý do quyết định<input
              v-model="draft.reason"
              maxlength="1000"
              :disabled="!editable" /></label
          ><label class="ed-field full"
            >Nội dung quyết định<textarea
              v-model="draft.content"
              maxlength="1000"
              rows="3"
              :disabled="!editable"
            />
          </label>
        </div>
      </section>
      <section v-if="step === 2" class="ed-card">
        <h2 class="font-headline text-headline-md mb-4">Bước 2 — Phạm vi áp dụng</h2>
        <div class="decision-scope-options">
          <label class="ed-scope"
            ><input
              v-model="draft.scope"
              type="radio"
              value="hotel"
              @change="scopeChanged"
              :disabled="!editable"
            />
            <div>
              <strong>A. Toàn đơn vị</strong>
              <p class="text-body-sm mt-1">Toàn bộ nhân sự phù hợp điều kiện lọc.</p>
            </div></label
          ><label class="ed-scope"
            ><input
              v-model="draft.scope"
              type="radio"
              value="departments"
              @change="scopeChanged"
              :disabled="!editable"
            />
            <div>
              <strong>B. Theo bộ phận</strong>
              <p class="text-body-sm mt-1">Kết hợp nhiều bộ phận và chức vụ.</p>
            </div></label
          >
          <label class="ed-scope"
            ><input
              v-model="draft.scope"
              type="radio"
              value="employees"
              :disabled="!editable"
              @change="scopeChanged"
            />
            <div>
              <strong>C. Chọn nhân viên</strong>
              <p class="text-body-sm mt-1">Chọn trực tiếp những người áp dụng.</p>
            </div></label
          >
        </div>
        <div class="decision-scope-filters">
          <label class="ed-field"
            >Bộ phận (chọn nhiều)<MultiSelect
              v-model="draft.departments"
              :options="departmentCatalog"
              :disabled="!editable || directoryLoading || draft.scope !== 'departments'"
              aria-label="Bộ phận áp dụng" /></label
          ><label class="ed-field"
            >Chức vụ (chọn nhiều)<MultiSelect
              v-model="draft.positions"
              :options="positionCatalog"
              :disabled="!editable || directoryLoading"
              placeholder="Tất cả chức vụ"
              aria-label="Chức vụ áp dụng" /></label
          ><label class="ed-field"
            >Tình trạng nhân viên<select v-model="draft.employeeState" :disabled="!editable">
              <option value="">Tất cả</option>
              <option v-for="(label, code) in employeeStatusLabels" :key="code" :value="code">
                {{ label }}
              </option>
            </select></label
          ><label class="ed-field">Loại hợp đồng<input value="Chưa có dữ liệu" disabled /></label>
        </div>
        <p class="ed-note mt-3">
          Khi thay đổi phạm vi, các nhân viên đã chọn ngoài phạm vi sẽ được báo lỗi để bạn kiểm tra,
          không tự xóa dữ liệu điều chỉnh.
        </p>
      </section>
      <section v-if="step === 3" class="ed-card">
        <div class="flex justify-between items-center flex-wrap gap-3 mb-4">
          <div>
            <h2 class="font-headline text-headline-md">Bước 3 — Lựa chọn Nhân viên áp dụng</h2>
            <p class="text-body-sm mt-1">
              Đã chọn: <strong>{{ draft.changes.length }} nhân viên</strong>
            </p>
          </div>
          <div class="ed-actions decision-employee-search">
            <input
              v-model="search"
              placeholder="Tìm mã NV hoặc họ tên…"
              aria-label="Tìm nhân viên"
            /><AppButton
              unstyled
              class="ed-secondary"
              :disabled="!editable || directoryLoading || !!directoryError"
              @click="selectAll"
              >Chọn tất cả kết quả</AppButton
            >
          </div>
        </div>
        <DataTable :value="people" :loading="directoryLoading" data-key="id" scrollable
          ><Column header="Chọn"
            ><template #body="{ data }"
              ><input
                type="checkbox"
                :checked="draft.changes.some((row) => row.employeeId === data.id)"
                :disabled="!editable"
                :aria-label="'Chọn ' + data.name"
                @change="
                  chooseEmployee(data.id, ($event.target as HTMLInputElement).checked)
                " /></template></Column
          ><Column field="id" header="Mã NV" /><Column
            field="name"
            header="Họ và tên"
            style="min-width: 180px"
          /><Column header="Bộ phận hiện tại"
            ><template #body="{ data }">{{ data.snapshot.department }}</template></Column
          ><Column header="Chức vụ hiện tại"
            ><template #body="{ data }">{{ data.snapshot.position }}</template></Column
          ><Column header="Loại HĐ"
            ><template #body="{ data }">{{ data.contract || '—' }}</template></Column
          ><Column header="Lương hiện tại"
            ><template #body="{ data }">{{
              data.salaryLoaded === false ? '—' : decisionMoney(data.snapshot.components.BASE)
            }}</template></Column
          ><Column header="PC chức vụ"
            ><template #body="{ data }">{{
              data.salaryLoaded === false
                ? '—'
                : decisionMoney(data.snapshot.components.POSITION || 0)
            }}</template></Column
          ><Column header="Trạng thái"
            ><template #body="{ data }">{{
              employeeStatusLabels[data.state] || data.state || '—'
            }}</template></Column
          ><template #empty>Không có nhân viên phù hợp.</template></DataTable
        >
        <div v-if="draft.changes.length" class="mt-3">
          <strong class="text-label-md">Đang chọn:</strong>
          <div class="ed-actions mt-2">
            <AppButton
              v-for="change in draft.changes"
              :key="change.employeeId"
              unstyled
              class="ed-secondary"
              :disabled="!editable"
              @click="select(change.employeeId, false)"
              >{{ change.employeeId }} ×</AppButton
            >
          </div>
        </div>
      </section>
      <section v-if="step === 4" class="ed-card">
        <div
          class="flex items-center justify-between flex-wrap gap-4 mb-4 pb-4 border-b border-light-outline-variant"
        >
          <label class="ed-field decision-employee-picker"
            >Nhân viên đang thiết lập<select v-model="activeEmployee">
              <option v-for="row in draft.changes" :key="row.employeeId" :value="row.employeeId">
                {{ row.employeeId }} —
                {{
                  row.employee?.name ||
                  service.employees.find((person) => person.id === row.employeeId)?.name
                }}
              </option>
            </select></label
          ><AppButton
            unstyled
            class="ed-secondary"
            :disabled="!editable || !activeChange"
            @click="
              groupVisible = true;
              groupFields = [];
            "
            >Áp dụng chung cho nhóm</AppButton
          >
        </div>
        <nav class="ed-tabs" role="tablist" aria-label="Nội dung điều chỉnh">
          <button
            v-for="(label, index) in tabs"
            :key="label"
            role="tab"
            :aria-selected="activeTab === index"
            @click="activeTab = index"
          >
            {{ label }}
          </button>
        </nav>
        <div v-if="targetError" class="ed-error" role="alert">
          {{ getApiErrorMessage(targetError) }}<AppButton label="Tải lại chức danh" @click="directory.loadTarget" />
        </div>
        <div v-if="activeChange">
          <div v-if="activeTab === 0" class="ed-form-grid decision-adjustment-grid">
            <label class="ed-field"
              >Bộ phận hiện tại<input :value="activeChange.before.department" readonly /></label
            ><label class="ed-field"
              >Bộ phận mới<select
                :value="activeChange.after.department"
                :disabled="!editable || directoryLoading"
                @change="changeDepartment(($event.target as HTMLSelectElement).value)"
              >
                <option value="" disabled>Chọn bộ phận</option>
                <option v-for="item in departmentCatalog" :key="item">{{ item }}</option>
              </select></label
            ><label class="ed-field"
              >Chức vụ hiện tại<input :value="activeChange.before.position" readonly /></label
            ><label class="ed-field"
              >Chức vụ mới<select
                v-model="activeChange.after.position"
                :disabled="
                  !editable || targetLoading || !!targetError || activeChange.jobChangeType === 'M'
                "
              >
                <option value="">Chọn chức danh</option>
                <option v-for="item in targetPositionNames" :key="item">{{ item }}</option>
              </select></label
            ><label class="ed-field"
              >Loại biến động<select
                v-model="activeChange.jobChangeType"
                :disabled="!editable"
                @change="if (activeChange.jobChangeType === 'M') activeChange.after.position = '';"
              >
                <option :value="undefined">Tự xác định theo thay đổi</option>
                <option value="D">Điều chuyển</option>
                <option value="B">Bổ nhiệm</option>
                <option value="M">Miễn nhiệm</option>
              </select></label
            ><label class="ed-field full"
              >Lý do ngoại lệ<input
                v-model="activeChange.exceptionReason"
                maxlength="500"
                :disabled="!editable" /></label
            ><label class="ed-field decision-date"
              >Ngày hiệu lực nhân viên<AppDatePicker
                :model-value="dateValue(activeChange.effectiveDate)"
                date-format="dd/mm/yy"
                show-icon
                :disabled="!editable"
                @update:model-value="activeChange.effectiveDate = calendar($event)"
            /></label>
          </div>
          <DecisionSalaryEditor
            v-if="activeTab === 1"
            :key="activeChange.employeeId"
            :change="activeChange"
            :disabled="!editable"
          />
        </div>
        <p v-else class="ed-empty">Chọn nhân viên ở bước 3 để thiết lập.</p>
      </section>
      <section v-if="step === 5" class="ed-card">
        <div class="flex justify-between items-center gap-3 mb-4">
          <h2 class="font-headline text-headline-md">
            Bước 5 — Xem trước Quyết định & Tổng hợp biến động
          </h2>
          <AppButton unstyled class="ed-secondary" @click="previewVisible = true"
            >Xem văn bản hành chính</AppButton
          >
        </div>
        <div class="grid grid-cols-3 gap-4 mb-4">
          <div class="ed-note">
            Tổng nhân viên<br /><strong class="text-headline-md">{{ draft.changes.length }}</strong>
          </div>
          <div class="ed-note">
            Điều chuyển / Bổ nhiệm<br /><strong class="text-headline-md">{{
              draft.changes.filter(
                (row) =>
                  row.before.department !== row.after.department ||
                  row.before.position !== row.after.position,
              ).length
            }}</strong>
          </div>
          <div class="ed-note">
            Chênh lệch giá trị cố định<br /><strong class="font-mono text-title-md">{{
              decisionMoney(incomeDelta(draft))
            }}</strong>
          </div>
        </div>
        <DecisionChangesTable :changes="draft.changes" />
      </section>
      <section v-if="step === 6" class="ed-card">
        <h2 class="font-headline text-headline-md mb-4">Bước 6 — Luồng Phê duyệt & Gửi duyệt</h2>
        <p class="ed-note mb-4">
          Gửi quyết định sang Chờ phê duyệt (02). Người có quyền sẽ duyệt (04) hoặc yêu cầu điều
          chỉnh (03); quyết định đã duyệt mới được ban hành (05). Phase này chưa lưu quy trình phê
          duyệt nhiều cấp và chưa chạy áp dụng công tác/lương.
        </p>
        <div class="ed-actions" style="justify-content: flex-end">
          <AppButton unstyled class="ed-primary" :disabled="!editable" @click="submit"
            >Xác nhận Gửi phê duyệt</AppButton
          >
        </div>
      </section>
      <footer class="ed-footer">
        <AppButton unstyled class="ed-secondary" :disabled="step === 1" @click="go(step - 1)"
          >Quay lại</AppButton
        ><AppButton
          v-if="step < 6"
          :disabled="loading || saving"
          unstyled
          class="ed-primary"
          @click="go(step + 1)"
          >Tiếp tục</AppButton
        >
      </footer>
      <AppDialog
        v-model:visible="groupVisible"
        modal
        append-to="self"
        header="Áp dụng chung cho nhóm"
        :style="{ width: '520px', maxWidth: '95vw' }"
        ><p class="ed-note mb-4">
          Chỉ sao chép các trường bạn chọn từ {{ activeEmployee }}. Dữ liệu trước thay đổi của từng
          người được giữ nguyên.
        </p>
        <div class="ed-stack">
          <label
            v-for="field in [
              { key: 'department', label: 'Bộ phận mới' },
              { key: 'position', label: 'Chức vụ mới' },
              { key: 'jobType', label: 'Loại biến động' },
              { key: 'date', label: 'Ngày hiệu lực' },
            ]"
            :key="field.key"
            ><input v-model="groupFields" type="checkbox" :value="field.key" />
            {{ field.label }}</label
          >
        </div>
        <div class="ed-actions mt-3">
          <AppButton unstyled class="ed-secondary" @click="groupVisible = false">Hủy</AppButton
          ><AppButton
            unstyled
            class="ed-primary"
            :disabled="!groupFields.length"
            @click="applyGroup"
            >Áp dụng cho {{ draft.changes.length }} nhân viên</AppButton
          >
        </div></AppDialog
      >
      <DecisionDocumentPreview v-model:visible="previewVisible" :decision="draft" />
    </div>
  </DecisionPage>
</template>
<style scoped>
.decision-wizard {
  container-type: inline-size;
  gap: 16px;
}
.decision-wizard .ed-card {
  padding: 18px 20px;
}
.decision-wizard .ed-card h2 {
  font-size: 16px;
  line-height: 1.45;
  margin-bottom: 16px;
}
.decision-wizard .ed-form-grid,
.decision-scope-filters,
.decision-money-grid {
  display: grid;
  align-items: start;
  gap: 14px 16px;
}
.decision-wizard .decision-information {
  grid-template-columns: 170px minmax(220px, 330px) 174px 174px;
  max-width: 960px;
}
.decision-wizard .ed-field {
  align-content: start;
  gap: 6px;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.45;
}
.decision-wizard .ed-field small {
  font-size: 11px;
  font-weight: 400;
  color: #626a77;
}
.decision-wizard .ed-field input,
.decision-wizard .ed-field select,
.decision-employee-search > input {
  min-height: 36px;
  height: 36px;
  padding: 7px 10px;
  font-size: 13px;
  font-weight: 400;
  box-sizing: border-box;
  min-width: 0;
}
.decision-wizard .ed-field textarea {
  min-height: 88px;
  padding: 9px 10px;
  font-size: 13px;
  font-weight: 400;
  line-height: 1.6;
  resize: vertical;
}
.decision-wizard :deep(.p-datepicker),
.decision-wizard :deep(.p-inputnumber),
.decision-wizard :deep(.p-multiselect) {
  min-height: 36px;
  font-size: 13px;
}
.decision-wizard :deep(.p-datepicker-input),
.decision-wizard :deep(.p-inputnumber-input) {
  height: 36px;
  min-width: 0;
  padding: 7px 10px;
  font-size: 13px;
}
.decision-wizard :deep(.p-datepicker-dropdown) {
  width: 34px;
}
.decision-wizard :deep(.p-multiselect-label) {
  padding: 7px 10px;
  white-space: normal;
  overflow-wrap: anywhere;
}
.decision-wizard .ed-stepper {
  padding: 10px;
  gap: 4px;
}
.decision-wizard .ed-stepper button {
  padding: 7px;
}
.decision-wizard .ed-step-number {
  width: 25px;
  height: 25px;
}
.decision-scope-options {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  max-width: 864px;
  gap: 12px;
  margin-bottom: 18px;
}
.ed-scope {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 14px;
  border: 1px solid #c1c7d3;
  border-radius: 8px;
  cursor: pointer;
  font-size: 13px;
}
.ed-scope:has(input:checked) {
  border-color: #005396;
  box-shadow: inset 0 0 0 1px #005396;
  background: #f2f3fb;
}
.decision-scope-filters {
  grid-template-columns: minmax(200px, 280px) minmax(200px, 280px) 190px 190px;
  max-width: 1000px;
}
.decision-wizard .decision-adjustment-grid {
  grid-template-columns: repeat(2, minmax(0, 280px));
  max-width: 576px;
}
.decision-adjustment-grid .ed-field:last-child:nth-child(odd) {
  max-width: 190px;
}
.decision-money-grid {
  grid-template-columns: repeat(3, minmax(0, 240px));
  max-width: 752px;
}
.decision-employee-picker {
  width: min(100%, 380px);
}
.decision-employee-search > input {
  width: 260px;
  max-width: 100%;
}
.decision-wizard .ed-native-table :deep(.p-inputnumber) {
  width: 180px;
}
@container (max-width: 1000px) {
  .decision-wizard .decision-information {
    grid-template-columns: 170px minmax(220px, 330px);
    max-width: 516px;
  }
  .decision-date {
    max-width: 174px;
  }
  .decision-scope-filters {
    grid-template-columns: repeat(2, minmax(0, 280px));
    max-width: 576px;
  }
}
@container (max-width: 700px) {
  .decision-scope-options {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .decision-wizard .ed-stepper {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .decision-money-grid {
    grid-template-columns: repeat(2, minmax(0, 240px));
  }
}
@container (max-width: 520px) {
  .decision-wizard .decision-information,
  .decision-scope-filters,
  .decision-wizard .decision-adjustment-grid,
  .decision-money-grid,
  .decision-scope-options {
    grid-template-columns: minmax(0, 1fr);
    max-width: none;
  }
  .decision-code {
    max-width: 190px;
  }
  .decision-type {
    max-width: 330px;
  }
  .decision-wizard .ed-card {
    padding: 14px;
  }
  .decision-wizard .ed-stepper {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
