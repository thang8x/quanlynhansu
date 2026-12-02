<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import Dialog from 'primevue/dialog';
import Drawer from 'primevue/drawer';
import Paginator from 'primevue/paginator';
import Tabs from 'primevue/tabs';
import TabList from 'primevue/tablist';
import Tab from 'primevue/tab';
import TabPanels from 'primevue/tabpanels';
import TabPanel from 'primevue/tabpanel';
import AppButton from '@/components/common/AppButton.vue';
import type { AttendancePeriod } from '@/modules/attendance-periods/period.types';
import type {
  AttendanceCheckResult,
  AttendanceCheckDetail,
  AttendanceCloseCheck,
} from '@/modules/attendance-reconciliation/phase-one.service';
import {
  buildCheckTables,
  checkIssueCodes,
  checkCodeTone,
  type CheckIssueTone,
  getIssueDetails,
} from './check-calendar';
import { displayDate, monthDates, numberText } from './monthly.utils';

const props = defineProps<{
  period: AttendancePeriod | null;
  freshPeriod?: AttendancePeriod;
  month: string;
  result?: AttendanceCheckResult;
  readiness?: AttendanceCloseCheck;
  readinessError: string;
  errors: string[];
  departments: { code: string; label: string }[];
  loading: boolean;
  checking: boolean;
  canRun: boolean;
  closeReady: boolean;
  periodError: string;
}>();
defineEmits<{ run: []; refresh: [] }>();

const department = ref('');
const employee = ref('');
const errorCode = ref('');
const first = ref(0);
const activeResultTab = ref('normal');
const readinessOpen = ref(false);
const pageSize = 25;
const rows = computed(() => props.result?.chiTiet?.items ?? []);
const summary = computed(() => props.result?.tongHop);
const departmentsWithCounts = computed(() => {
  const units = new Map(props.departments.map((item) => [item.code, { ...item, count: 0 }]));
  for (const row of rows.value) {
    const code = row.maBoPhan || '__unassigned';
    const unit = units.get(code) ?? {
      code,
      label: row.tenBoPhan || row.maBoPhan || 'Chưa có bộ phận',
      count: 0,
    };
    unit.count++;
    units.set(code, unit);
  }
  return [...units.values()].sort((a, b) => a.label.localeCompare(b.label, 'vi'));
});
const employeeText = (value: string | null | undefined) =>
  (value || '').trim().toLocaleLowerCase('vi');
const employeeRows = computed(() =>
  rows.value.filter((row) => {
    const term = employeeText(employee.value);
    return (
      (!department.value || (row.maBoPhan || '__unassigned') === department.value) &&
      (!term ||
        employeeText(row.hoTen).includes(term) ||
        employeeText(row.maNhanVien).includes(term))
    );
  }),
);
const errorCodes = computed(() => [...new Set(rows.value.flatMap(checkIssueCodes))].sort());
const tables = computed(() => buildCheckTables(employeeRows.value, errorCode.value));
const page = computed(() => tables.value.normal.slice(first.value, first.value + pageSize));
const issueSections = [
  { tone: 'error', title: 'Công bất hợp lệ', symbol: 'E' },
  { tone: 'warning', title: 'Công cảnh báo', symbol: 'W' },
] as const;
const issueFirst = reactive({ error: 0, warning: 0 });
const expanded = reactive({ error: new Set<string>(), warning: new Set<string>() });
const issuePages = computed(() => ({
  error: tables.value.error.slice(issueFirst.error, issueFirst.error + pageSize),
  warning: tables.value.warning.slice(issueFirst.warning, issueFirst.warning + pageSize),
}));
function toggleIssue(tone: CheckIssueTone, employeeKey: string) {
  if (!expanded[tone].delete(employeeKey)) expanded[tone].add(employeeKey);
}
function sortedIssueDays(days: ReturnType<typeof buildCheckTables>['error'][number]['days']) {
  return [...days.values()].sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999'));
}
const days = computed(() => {
  const [month, year] = props.month.split('/').map(Number);
  const dates = new Set(monthDates(year, month));
  for (const row of rows.value) dates.add(row.ngayChamCong?.slice(0, 10) || '');
  return [...dates]
    .sort((a, b) => (a && b ? a.localeCompare(b) : a ? -1 : b ? 1 : 0))
    .map((date) => ({
      date,
      label: !date
        ? 'Chưa rõ ngày'
        : date.slice(0, 7) === year + '-' + String(month).padStart(2, '0')
          ? String(Number(date.slice(8, 10)))
          : displayDate(date),
      weekend: [0, 6].includes(new Date(date + 'T12:00:00Z').getUTCDay()),
    }));
});
const selected = ref<{
  employee: AttendanceCheckDetail;
  date: string;
  code: string;
  groups: ReturnType<typeof getIssueDetails>;
}>();
const selectedIndex = ref(0);
const activeDetail = computed(() => selected.value?.groups[selectedIndex.value]);
const selectedDateLabel = computed(() =>
  selected.value?.date ? displayDate(selected.value.date) : 'Chưa rõ ngày công',
);

function openDetails(
  employee: AttendanceCheckDetail,
  date: string,
  code: string,
  rows: AttendanceCheckDetail[],
) {
  const groups = getIssueDetails(rows, { employee, date, code });
  if (!groups.length) return;
  selectedIndex.value = 0;
  selected.value = { employee, date, code, groups };
}
const blockedCodes = computed(
  () =>
    props.readiness?.danhSachMaChan
      ?.split(/[,;|\r\n]+/)
      .map((code) => code.trim())
      .filter(Boolean) ?? [],
);
watch([department, employee, errorCode, rows], () => {
  first.value = 0;
  issueFirst.error = 0;
  issueFirst.warning = 0;
  expanded.error.clear();
  expanded.warning.clear();
  selected.value = undefined;
});
watch(
  () => props.period?.id,
  () => {
    department.value = '';
    employee.value = '';
    errorCode.value = '';
    readinessOpen.value = false;
  },
);

const detailFields = [
  { label: 'Ca', value: (row: Row) => row.maCa },
  {
    label: 'Kết quả',
    value: (row: Row) => (row.congDat == null ? null : row.congDat ? 'Đạt' : 'Không đạt'),
  },
  { label: 'Phút đi trễ', value: (row: Row) => row.soPhutTre },
  { label: 'Phút về sớm', value: (row: Row) => row.soPhutVeSom },
  { label: 'Bổ sung ca', value: (row: Row) => flag(row.boSungCa) },
  { label: 'Bổ sung công', value: (row: Row) => flag(row.boSungCong) },
  { label: 'Bổ sung tăng ca', value: (row: Row) => flag(row.boSungTangCa) },
  { label: 'Trừ lương', value: (row: Row) => flag(row.coBiTruLuong) },
  { label: 'Chặn chốt', value: (row: Row) => flag(row.chanChotCong) },
];
type Row = (typeof rows.value)[number];
const flag = (value: boolean | number | null | undefined) =>
  value == null ? null : value ? 'Có' : 'Không';
</script>

<template>
  <div class="monthly-toolbar">
    <div>
      <h2>Kiểm tra công tháng {{ month }}</h2>
      <p v-if="period" class="monthly-subtitle">Kỳ {{ period.maKy }}</p>
    </div>
    <div class="check-actions">
      <AppButton
        label="Tải lại"
        icon="pi pi-refresh"
        severity="secondary"
        text
        :disabled="loading || checking"
        @click="$emit('refresh')"
      />
      <AppButton
        label="Kiểm tra công"
        icon="pi pi-search"
        :loading="checking"
        :disabled="!canRun"
        @click="$emit('run')"
      />
    </div>
  </div>
  <div class="check-workspace">
    <aside aria-label="Lọc theo bộ phận" class="check-departments">
      <h3>Bộ phận</h3>
      <button type="button" :aria-pressed="!department" @click="department = ''">
        <span>Tất cả bộ phận</span><small>{{ numberText(rows.length) }}</small>
      </button>
      <button
        v-for="unit in departmentsWithCounts"
        :key="unit.code"
        type="button"
        :aria-pressed="department === unit.code"
        @click="department = unit.code"
      >
        <span>{{ unit.label }}</span
        ><small>{{ numberText(unit.count) }}</small>
      </button>
    </aside>
    <section
      class="check-results"
      aria-label="Kết quả kiểm tra công"
      :aria-busy="loading || checking"
    >
      <div class="check-header">
        <p role="status" class="check-status" :class="{ ready: closeReady }">
          {{
            closeReady
              ? 'Sẵn sàng chốt công'
              : loading || checking
                ? 'Đang xác minh điều kiện chốt'
                : readiness?.lyDo || 'Chưa đủ điều kiện chốt công'
          }}
        </p>
        <AppButton
          label="Điều kiện chốt công"
          icon="pi pi-list-check"
          outlined
          severity="secondary"
          :disabled="!period || loading || checking"
          @click="readinessOpen = true"
        />
      </div>
      <p v-if="freshPeriod?.ngayChot" class="monthly-subtitle">
        Đã chốt ngày {{ displayDate(freshPeriod.ngayChot) }}.
      </p>
      <p v-if="periodError" class="monthly-error" role="alert">{{ periodError }}</p>
      <p v-for="(message, index) in errors" :key="index" class="monthly-error" role="alert">
        {{ message }}
      </p>
      <p v-if="readinessError" class="monthly-error" role="alert">{{ readinessError }}</p>
      <p v-if="loading || checking" class="check-empty" role="status">
        {{ checking ? 'Đang kiểm tra công theo kỳ…' : 'Đang tải kết quả kiểm tra…' }}
      </p>
      <p v-else-if="!period" class="check-empty">Chọn kỳ chấm công để xem kết quả kiểm tra.</p>
      <template v-else>
        <dl v-if="summary" class="monthly-metrics">
          <div>
            <dt>Nhân viên</dt>
            <dd>{{ numberText(summary.tongSoNhanVien) }}</dd>
          </div>
          <div>
            <dt>Công đạt / Không đạt</dt>
            <dd>
              {{ numberText(summary.soCongDat ?? summary.tongCongDat) }} /
              {{ numberText(summary.soCongKhongDat ?? summary.tongCongKhongDat) }}
            </dd>
          </div>
          <div>
            <dt>Cần bổ sung công</dt>
            <dd>{{ numberText(summary.soCongCanBoSung) }}</dd>
          </div>
          <div>
            <dt>Cần bổ sung tăng ca</dt>
            <dd>{{ numberText(summary.soCongCanBoSungTangCa) }}</dd>
          </div>
          <div>
            <dt>Cần ghi nhận phép</dt>
            <dd>{{ numberText(summary.soCongCanLogPhep) }}</dd>
          </div>
        </dl>
        <div class="check-filters">
          <label
            >Nhân viên<input v-model="employee" type="search" placeholder="Nhập mã hoặc họ tên"
          /></label>
          <label
            >Mã lỗi / cảnh báo<select v-model="errorCode">
              <option value="">Tất cả mã</option>
              <option v-for="code in errorCodes" :key="code" :value="code">{{ code }}</option>
            </select></label
          >
        </div>
        <Tabs v-model:value="activeResultTab" class="check-result-tabs" scrollable lazy>
          <TabList aria-label="Nhóm kết quả kiểm tra công">
            <Tab value="normal"><span class="check-badge normal">N</span> Công hợp lệ</Tab>
            <Tab v-for="group in issueSections" :key="group.tone" :value="group.tone">
              <span class="check-badge" :class="group.tone">{{ group.symbol }}</span>
              {{ group.title }}
            </Tab>
          </TabList>
          <TabPanels>
            <TabPanel value="normal" class="check-group">
              <p v-if="!tables.normal.length" class="check-empty">
                Không có công hợp lệ theo bộ lọc nhân viên và bộ phận.
              </p>
              <div
                v-else
                class="check-scroll"
                role="region"
                aria-label="Bảng kết quả kiểm tra công"
                tabindex="0"
              >
                <table class="check-grid">
                  <thead>
                    <tr>
                      <th class="check-person" scope="col">Thông tin nhân viên</th>
                      <th
                        v-for="day in days"
                        :key="day.date"
                        scope="col"
                        :class="{ weekend: day.weekend }"
                      >
                        <time v-if="day.date" :datetime="day.date" :title="displayDate(day.date)">{{
                          day.label
                        }}</time>
                        <span v-else>{{ day.label }}</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="employeeRow in page" :key="employeeRow.key">
                      <th class="check-person" scope="row">
                        <strong>{{
                          employeeRow.person.hoTen ||
                          employeeRow.person.maNhanVien ||
                          'Chưa rõ nhân viên'
                        }}</strong>
                        <small>{{
                          [
                            employeeRow.person.maNhanVien,
                            employeeRow.person.tenBoPhan || employeeRow.person.maBoPhan,
                          ]
                            .filter(Boolean)
                            .join(' · ')
                        }}</small>
                      </th>
                      <td v-for="day in days" :key="day.date" :class="{ weekend: day.weekend }">
                        <span v-if="employeeRow.days.has(day.date)" class="check-badge normal"
                          >N</span
                        >
                        <span v-else class="check-blank">—</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <Paginator
                v-if="tables.normal.length > pageSize"
                v-model:first="first"
                :rows="pageSize"
                :total-records="tables.normal.length"
                template="PrevPageLink CurrentPageReport NextPageLink"
                current-page-report-template="{first}–{last} / {totalRecords}"
              />
            </TabPanel>
            <TabPanel
              v-for="group in issueSections"
              :key="group.tone"
              :value="group.tone"
              class="check-group"
            >
              <p v-if="!tables[group.tone].length" class="check-empty">
                Không có kết quả theo bộ lọc.
              </p>
              <table v-else class="check-summary">
                <thead>
                  <tr>
                    <th scope="col">Nhân viên</th>
                    <th scope="col">Bộ phận</th>
                    <th scope="col">Tổng ngày công</th>
                  </tr>
                </thead>
                <tbody>
                  <template v-for="person in issuePages[group.tone]" :key="person.key">
                    <tr class="check-summary-row" @click="toggleIssue(group.tone, person.key)">
                      <th scope="row">
                        <button
                          type="button"
                          class="check-expand"
                          :aria-expanded="expanded[group.tone].has(person.key)"
                          @click.stop="toggleIssue(group.tone, person.key)"
                        >
                          <i
                            :class="
                              expanded[group.tone].has(person.key)
                                ? 'pi pi-chevron-down'
                                : 'pi pi-chevron-right'
                            "
                            aria-hidden="true"
                          />
                          <span
                            >{{
                              person.person.hoTen || person.person.maNhanVien || 'Chưa rõ nhân viên'
                            }}
                            <small v-if="person.person.hoTen && person.person.maNhanVien">{{
                              person.person.maNhanVien
                            }}</small>
                          </span>
                        </button>
                      </th>
                      <td>{{ person.person.tenBoPhan || person.person.maBoPhan || '—' }}</td>
                      <td>
                        <strong>{{
                          numberText(person.days.size - Number(person.days.has('')))
                        }}</strong>
                        <small v-if="person.days.has('')">Có bản ghi chưa rõ ngày</small>
                      </td>
                    </tr>
                    <tr v-if="expanded[group.tone].has(person.key)">
                      <td colspan="3" class="check-strip-cell">
                        <div
                          class="check-issue-strip"
                          role="group"
                          :aria-label="group.title + ' theo ngày'"
                        >
                          <div
                            v-for="day in sortedIssueDays(person.days)"
                            :key="day.date"
                            class="check-issue-day"
                          >
                            <time v-if="day.date" :datetime="day.date">{{
                              displayDate(day.date)
                            }}</time>
                            <span v-else>Chưa rõ ngày</span>
                            <div class="check-cell">
                              <button
                                v-for="code in day.codes"
                                :key="code"
                                type="button"
                                class="check-badge check-code-button"
                                :class="group.tone"
                                :aria-label="
                                  code +
                                  ' · ' +
                                  (day.date ? displayDate(day.date) : 'Chưa rõ ngày') +
                                  ' · ' +
                                  (person.person.maNhanVien || person.person.hoTen)
                                "
                                @click="openDetails(person.person, day.date, code, day.details)"
                              >
                                {{ code }}
                              </button>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  </template>
                </tbody>
              </table>
              <Paginator
                v-if="tables[group.tone].length > pageSize"
                v-model:first="issueFirst[group.tone]"
                :rows="pageSize"
                :total-records="tables[group.tone].length"
                template="PrevPageLink CurrentPageReport NextPageLink"
                current-page-report-template="{first}–{last} / {totalRecords}"
              />
            </TabPanel>
          </TabPanels>
        </Tabs>
      </template>
    </section>
  </div>
  <Drawer
    :visible="Boolean(selected)"
    modal
    header="Chi tiết kiểm tra công"
    position="right"
    :style="{ width: 'min(600px, 100vw)' }"
    @update:visible="selected = undefined"
  >
    <div v-if="selected && activeDetail" class="check-drawer">
      <header class="check-drawer-context">
        <div class="check-drawer-heading">
          <div>
            <h3>{{ selected.employee.hoTen || selected.employee.maNhanVien || 'Nhân viên' }}</h3>
            <p v-if="selected.employee.tenBoPhan || selected.employee.maBoPhan">
              {{ selected.employee.tenBoPhan || selected.employee.maBoPhan }}
            </p>
          </div>
          <span class="check-badge" :class="checkCodeTone(selected.code)">{{ selected.code }}</span>
        </div>
        <dl>
          <div>
            <dt>Mã nhân viên</dt>
            <dd>{{ selected.employee.maNhanVien || '—' }}</dd>
          </div>
          <div>
            <dt>Ngày công</dt>
            <dd>{{ selectedDateLabel }}</dd>
          </div>
          <div>
            <dt>Loại</dt>
            <dd>
              {{ checkCodeTone(selected.code) === 'error' ? 'Công bất hợp lệ' : 'Công cảnh báo' }}
            </dd>
          </div>
        </dl>
      </header>

      <label v-if="selected.groups.length > 1" class="check-detail-picker">
        Bản ghi liên quan
        <select v-model.number="selectedIndex">
          <option v-for="(detail, index) in selected.groups" :key="index" :value="index">
            Bản ghi {{ index + 1 }}{{ detail.row.maCa ? ' · Ca ' + detail.row.maCa : '' }}
          </option>
        </select>
      </label>

      <section class="check-detail">
        <h4>Nội dung kiểm tra</h4>
        <p>{{ activeDetail.row.noiDungQuyTac?.trim() || 'Chưa có mô tả cho mã này.' }}</p>
        <small v-if="activeDetail.copies > 1"
          >Đã gộp {{ activeDetail.copies }} bản ghi có cùng nội dung.</small
        >
      </section>

      <section class="check-detail">
        <h4>Thông tin công</h4>
        <dl>
          <div v-for="field in detailFields" :key="field.label">
            <dt>{{ field.label }}</dt>
            <dd>{{ field.value(activeDetail.row) ?? '—' }}</dd>
          </div>
        </dl>
      </section>
    </div>
  </Drawer>
  <Dialog
    v-model:visible="readinessOpen"
    modal
    header="Điều kiện chốt công"
    :draggable="false"
    :style="{ width: 'min(600px, 94vw)' }"
  >
    <p v-if="readinessError" class="monthly-error" role="alert">{{ readinessError }}</p>
    <template v-else-if="readiness">
      <p class="check-status" :class="{ ready: closeReady }">
        {{
          readiness.lyDo ||
          (closeReady ? 'Kỳ đủ điều kiện chốt công.' : 'Kỳ chưa đủ điều kiện chốt công.')
        }}
      </p>
      <dl class="monthly-metrics">
        <div>
          <dt>Dòng bị chặn</dt>
          <dd>{{ numberText(readiness.soDongBiChan) }}</dd>
        </div>
        <div>
          <dt>Phân ca thiếu công</dt>
          <dd>{{ numberText(readiness.soPhanCaThieuCong) }}</dd>
        </div>
        <div v-if="readiness.maLyDo">
          <dt>Mã lý do</dt>
          <dd>{{ readiness.maLyDo }}</dd>
        </div>
      </dl>
      <ul v-if="blockedCodes.length" class="check-codes" aria-label="Danh sách mã chặn">
        <li v-for="code in blockedCodes" :key="code">{{ code }}</li>
      </ul>
    </template>
    <p v-else>Chưa có thông tin điều kiện chốt công.</p>
    <template #footer
      ><AppButton label="Đóng" severity="secondary" outlined @click="readinessOpen = false"
    /></template>
  </Dialog>
</template>

<style scoped>
.check-actions,
.check-header,
.check-filters {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.check-header {
  justify-content: space-between;
}
.check-workspace {
  display: grid;
  grid-template-columns: minmax(145px, 215px) minmax(0, 1fr);
  gap: 14px;
  padding: 0 18px 18px;
}
.check-results {
  display: grid;
  gap: 12px;
  align-content: start;
  min-width: 0;
}
.check-departments {
  align-self: start;
  max-height: 480px;
  overflow: auto;
  padding: 8px;
  border: 1px solid #dbe5df;
  border-radius: 9px;
}
.check-departments h3 {
  margin: 5px 7px 9px;
  font-size: 14px;
}
.check-departments button {
  width: 100%;
  display: flex;
  justify-content: space-between;
  text-align: left;
  gap: 8px;
  padding: 8px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: inherit;
  cursor: pointer;
}
.check-departments button:hover,
.check-departments button[aria-pressed='true'] {
  background: #e5f2eb;
  color: #17563a;
}
.check-departments small {
  font-variant-numeric: tabular-nums;
}
.check-filters label {
  display: grid;
  gap: 4px;
  font-size: 13px;
}
.check-filters :is(input, select) {
  min-height: 36px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  padding: 4px 8px;
  font: inherit;
}
.check-status {
  margin: 0;
  padding: 7px 10px;
  background: #fff2dc;
  color: #754408;
  border-radius: 6px;
}
.check-status.ready {
  background: #e3f3e9;
  color: #17563a;
}
.check-empty {
  margin: 0;
  padding: 14px;
  color: #536278;
}
.check-scroll {
  max-height: 490px;
  overflow: auto;
  border: 1px solid #bdd2c4;
}
.check-grid {
  min-width: 100%;
  border-spacing: 0;
  text-align: left;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}
.check-grid :is(td, th) {
  padding: 8px 10px;
  white-space: nowrap;
  border-right: 1px solid #dce7df;
  border-bottom: 1px solid #dce7df;
}
.check-grid th {
  position: sticky;
  top: 0;
  background: #e1efe6;
  color: #21563d;
}
.check-grid .check-person {
  position: sticky;
  inset-inline-start: 0;
  z-index: 1;
  min-width: 160px;
  text-align: left;
  background: #fff;
  box-shadow: 3px 0 5px -4px #456557;
}
.check-grid thead .check-person {
  z-index: 3;
  background: #e1efe6;
}
.check-grid thead th {
  z-index: 2;
}
.check-grid :is(td, th):not(.check-person) {
  min-width: 42px;
  text-align: center;
  padding: 6px;
}
.check-grid .check-person small {
  display: block;
  margin-top: 3px;
  color: #536278;
  font-weight: 400;
}
.check-grid tbody td.weekend {
  background: #fff7e5;
}
.check-grid thead th.weekend {
  background: #ffedc8;
  color: #744a15;
}
.check-grid tbody tr:nth-child(even) .check-person {
  background: #f7faf8;
}
.check-cell {
  display: inline-flex;
  justify-content: center;
  gap: 3px;
  padding: 0;
}
button.check-cell {
  background: transparent;
  border: none;
  border-radius: 5px;
  font: inherit;
  cursor: pointer;
}
button.check-cell:hover {
  outline: 1px solid #79877d;
  outline-offset: 2px;
}
.check-badge {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  min-width: 24px;
  min-height: 24px;
  padding-inline: 5px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 700;
}
.check-badge.normal {
  color: #146139;
  background: #dff3e5;
}
.check-badge.error {
  color: #a31f2b;
  background: #ffe3e5;
}
.check-badge.warning {
  color: #775100;
  background: #ffedb3;
}
.check-badge.neutral {
  color: #475569;
  background: #edf1f5;
}
.check-blank {
  color: #718067;
}
.check-group {
  display: grid;
  min-width: 0;
  gap: 8px;
  border: 1px solid #dbe5df;
  border-radius: 8px;
}
.check-result-tabs {
  min-width: 0;
}
.check-result-tabs :deep(.p-tab) {
  gap: 8px;
}
.check-result-tabs :deep(.p-tabpanels) {
  padding: 10px 0 0;
}
.check-summary {
  width: 100%;
  table-layout: fixed;
  border-collapse: collapse;
  text-align: left;
  font-size: 13px;
}
.check-summary th,
.check-summary td {
  padding: 7px 10px;
  border-top: 1px solid #dce7df;
  overflow-wrap: anywhere;
}
.check-summary thead {
  background: #e1efe6;
  color: #21563d;
}
.check-summary th:first-child {
  width: 45%;
}
.check-summary th:last-child {
  width: 22%;
}
.check-summary-row {
  cursor: pointer;
}
.check-summary-row:hover,
.check-summary-row:focus-within {
  background: #f2f7f4;
}
.check-summary small {
  display: block;
  color: #536278;
  font-weight: 400;
}
.check-expand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 3px 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.check-issue-strip {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding: 4px;
}
.check-issue-day {
  display: grid;
  justify-items: center;
  gap: 5px;
  flex: 0 0 auto;
  padding: 6px 9px;
  border: 1px solid #dbe5df;
  border-radius: 6px;
  background: #fff;
  color: #263f34;
  font: inherit;
}
.check-code-button {
  border: 1px solid transparent;
  cursor: pointer;
  line-height: 1.35;
}
.check-code-button:hover,
.check-code-button:focus-visible {
  border-color: currentColor;
}
.check-drawer {
  display: grid;
  gap: 14px;
}
.check-drawer h3 {
  margin: 0;
}
.check-detail {
  padding: 12px;
  border: 1px solid #dbe5df;
  border-radius: 8px;
}
.check-detail dl {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin: 10px 0 0;
}
.check-drawer-context {
  padding: 16px;
  border: 1px solid #dbe5df;
  border-radius: 10px;
  background: #f6faf7;
}
.check-drawer-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}
.check-drawer-heading > div {
  min-width: 0;
}
.check-drawer-heading h3 {
  overflow-wrap: anywhere;
}
.check-drawer-heading p {
  margin: 4px 0 0;
  color: #536278;
}
.check-drawer-context dl {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 20px;
  margin: 12px 0 0;
}
.check-drawer-context dt {
  color: #475569;
  font-size: 12px;
}
.check-drawer-context dd {
  margin: 3px 0 0;
  font-weight: 600;
}
.check-detail h4 {
  margin: 0;
  font-size: 14px;
}
.check-detail p {
  margin: 8px 0 0;
  white-space: pre-line;
  overflow-wrap: anywhere;
}
.check-detail small {
  display: block;
  margin-top: 8px;
  color: #536278;
}
.check-detail-picker {
  display: grid;
  gap: 5px;
  font-size: 13px;
}
.check-detail-picker select {
  font: inherit;
  padding: 7px 9px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  background: #fff;
  color: inherit;
}
.check-detail dt {
  font-size: 12px;
  color: #475569;
}
.check-detail dd {
  margin: 3px 0 0;
  overflow-wrap: anywhere;
}
.check-codes {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 22px;
  overflow-wrap: anywhere;
}
@media (max-width: 700px) {
  .check-workspace {
    grid-template-columns: minmax(0, 1fr);
  }
  .check-departments {
    max-height: 170px;
  }
}
</style>
