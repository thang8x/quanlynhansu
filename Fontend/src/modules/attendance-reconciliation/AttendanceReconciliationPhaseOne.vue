<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import AppButton from '@/components/common/AppButton.vue';
import AppDrawer from '@/components/common/AppDrawer.vue';
import { useAuth } from '@/composables/useAuth';
import { usePermission } from '@/composables/usePermission';
import { changePeriodState, listPeriods } from '@/modules/attendance-periods/period.service';
import type { AttendancePeriod } from '@/modules/attendance-periods/period.types';
import { getDepartmentShifts, getScheduleDepartments, type ScheduleDepartment } from '@/services/modules/schedule-shift.service';
import { getApiErrorMessage } from '@/utils/error-message';
import {
  checkAttendanceByPeriod,
  getAttendanceCloseCheck,
  type AttendanceCloseCheck,
  getAttendanceCheckResult,
  getReconciliationPositions,
  type AttendanceCheckDetail,
  type AttendanceCheckSummary,
  type AttendanceDayDetail,
} from './phase-one.service';
import ReconciliationCalendar from './ReconciliationCalendar.vue';
import { getDailyAttendanceDetail } from '@/modules/daily-attendance/daily-attendance.service';
import type { ReconciliationShift } from './reconciliation-shift-display';
import AttendanceShiftComparison from './AttendanceShiftComparison.vue';
import './reconciliation.css';

const auth = useAuth();
const permission = usePermission();
const canRead = computed(
  () => (auth.role === 'Admin' || auth.role === 'HR Staff') && permission.can('attendance'),
);
const canEdit = computed(() => canRead.value && permission.can('attendance', 'edit'));
const periods = ref<AttendancePeriod[]>([]);
const departments = ref<ScheduleDepartment[]>([]);
const employeePositions = ref(new Map<string, string>());
const positionsUnavailable = ref(false);
const shiftCatalog = ref(new Map<string, ReconciliationShift>());
const shiftCatalogUnavailable = ref(false);
const positionsController = new AbortController();
const selectedYear = ref(new Date().getFullYear());
const selectedMonth = ref(new Date().getMonth() + 1);
const selectedDepartment = ref('');
const selectedPeriod = computed(() =>
  periods.value.find(
    (period) => period.nam === selectedYear.value && period.thang === selectedMonth.value,
  ),
);
const periodId = computed(() => (selectedPeriod.value ? String(selectedPeriod.value.id) : ''));
const years = computed(() => [...new Set(periods.value.map((period) => period.nam))].sort((a, b) => b - a));
const months = Array.from({ length: 12 }, (_, index) => index + 1);

const result = ref<{ chiTiet: { items: AttendanceCheckDetail[]; totalRecords: number }; tongHop: AttendanceCheckSummary | null }>();
const loadingPeriods = ref(false);
const loadingDepartments = ref(false);
const loadingResult = ref(false);
const actionPending = ref<'check' | 'close' | ''>('');
const pageError = ref('');
const actionMessage = ref('');
const activeResultTab = ref<'passed' | 'abnormal'>('passed');
const closeCheck = ref<AttendanceCloseCheck>();
interface AttendanceDetailField {
  label: string;
  value: string | number | boolean | null;
  trueLabel?: string;
  falseLabel?: string;
}
interface AttendanceDetailSection {
  title: string;
  fields: AttendanceDetailField[];
}

const orderedDetails = computed(() => {
  const rows = result.value?.chiTiet.items ?? [];
  return rows
    .filter((row) => !selectedDepartment.value || row.maBoPhan === selectedDepartment.value)
    .sort((a, b) =>
      (a.tenBoPhan || a.maBoPhan || '').localeCompare(b.tenBoPhan || b.maBoPhan || '', 'vi', { sensitivity: 'base' }) ||
      (a.maBoPhan || '').localeCompare(b.maBoPhan || '', 'vi', { sensitivity: 'base' }) ||
      a.maNhanVien.localeCompare(b.maNhanVien, 'vi', { sensitivity: 'base' }) ||
      (a.ngayChamCong ?? '').localeCompare(b.ngayChamCong ?? '') ||
      (a.maCa || '').localeCompare(b.maCa || '', 'vi', { sensitivity: 'base' }),
    );
});
function isAbnormal(row: AttendanceCheckDetail) {
  return !!row.maLoi?.trim() || !!row.maCanhBao?.trim() || row.congDat === false;
}
const passedDetails = computed(() => orderedDetails.value.filter((row) => !isAbnormal(row)));
const abnormalDetails = computed(() => orderedDetails.value.filter(isAbnormal));
const activeDetails = computed(() =>
  activeResultTab.value === 'passed' ? passedDetails.value : abnormalDetails.value,
);
const summary = computed(() => result.value?.tongHop ?? null);
const detailDrawerVisible = ref(false);
const selectedAttendanceRow = ref<AttendanceCheckDetail>();
const attendanceDayDetails = ref<AttendanceDayDetail[]>([]);
const attendanceDetailIndex = ref(0);
const attendanceDayDetail = computed(() => attendanceDayDetails.value[attendanceDetailIndex.value]);
const attendanceDetailLoading = ref(false);
const attendanceDetailError = ref('');
let attendanceDetailController: AbortController | undefined;
const selectedRowCodes = computed(() =>
  [selectedAttendanceRow.value?.maLoi, selectedAttendanceRow.value?.maCanhBao]
    .map((code) => code?.trim().toUpperCase())
    .filter((code): code is string => !!code),
);
const showSupplementWork = computed(() => selectedAttendanceRow.value?.boSungCong === true);
const showSupplementLeaveLog = computed(() => summary.value?.nguonKetQua === 'MOI' && selectedRowCodes.value.includes('W3'));
const attendanceDetailSections = computed<AttendanceDetailSection[]>(() => {
  const detail = attendanceDayDetail.value;
  if (!detail) return [];
  const field = (
    label: string,
    value: string | number | boolean | null,
    options: Omit<AttendanceDetailField, 'label' | 'value'> = {},
  ): AttendanceDetailField => ({ label, value, ...options });
  const dateTime = (value: string | null) =>
    value && value.includes('T') ? `${date(value)} ${value.slice(11, 16)}` : value;
  return [
    {
      title: 'Tổng hợp thời lượng công',
      fields: [
        field('Phút tiêu chuẩn', detail.soPhutTieuChuan),
        field('Phút làm việc', detail.soPhutLamViec),
        field('Phút vào trễ', detail.soPhutVaoTre),
        field('Phút về sớm', detail.soPhutVeSom),
        field('Phút qua đêm', detail.soPhutQuaDem),
        field('Phút tăng ca', detail.soPhutTangCa),
        field('Đã khóa', detail.locked, { trueLabel: 'Đã khóa', falseLabel: 'Chưa khóa' }),
      ],
    },
    {
      title: 'Thông tin ca và kỳ công',
      fields: [
        field('Mã nhân viên', detail.maNhanVien),
        field('Mã bộ phận', detail.maBoPhan),
        field('Kỳ chấm công ID', detail.kyChamCongId),
        field('Ngày chấm công', date(detail.ngayChamCong)),
        field('Mã ca', detail.maCa),
        field('Loại ca', detail.loaiCa),
        field('ID phân công ca', detail.bangPhanCaId),
        field('Mã chức vụ', detail.maChucVu),
        field('Trạng thái chấm công', detail.trangThaiCong),
        field('Ca qua đêm', detail.quaDem, { trueLabel: 'Ca qua đêm', falseLabel: 'Ca trong ngày' }),
        field('Số lượt quét', detail.soLanQuet),
      ],
    },
    {
      title: 'Thông tin bổ sung',
      fields: [
        field('ID bảng chấm công ngày', detail.id),
        field('Nghỉ phép hưởng lương', detail.nghiPhepHuongLuong),
        field('Nghỉ phép không lương', detail.nghiPhepKhongLuong),
        field('Nghỉ phép bù', detail.nghiPhepBu),
        field('Ngày lễ', detail.ngayLe, { trueLabel: 'Có', falseLabel: 'Không' }),
        field('Ngày cuối tuần', detail.ngayCuoiTuan),
        field('Số lần chỉnh sửa công', detail.chinhSuaCongLan),
        field('Ngày cập nhật lại công', dateTime(detail.ngayCapNhatLaiCong)),
        field('Người tạo', detail.createdBy),
        field('Người cập nhật', detail.updatedBy),
        field('Ngày tạo', dateTime(detail.createdAt)),
        field('Ngày cập nhật', dateTime(detail.updatedAt)),
      ],
    },
  ];
});
const canCheck = computed(
  () =>
    canEdit.value &&
    !!periodId.value &&
    !!result.value &&
    (summary.value === null || summary.value.ngayChotKyChamCong === null) &&
    !loadingResult.value &&
    !actionPending.value,
);
const canClose = computed(
  () =>
    canEdit.value &&
    !!periodId.value &&
    closeCheck.value?.sanSangChotCong === true &&
    selectedPeriod.value?.trangThai === 'O' &&
    !loadingResult.value &&
    !actionPending.value,
);

function number(value: number | null | undefined) {
  return new Intl.NumberFormat('vi-VN').format(Number(value) || 0);
}
function date(value?: string | null) {
  if (!value) return '—';
  const day = value.slice(0, 10);
  const parts = day.split('-');
  return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : day;
}
function periodLabel(period: AttendancePeriod) {
  return period.maKy || `${String(period.thang).padStart(2, '0')}/${period.nam}`;
}
async function openAttendanceDetail(row: AttendanceCheckDetail) {
  const id = periodId.value;
  if (!id) return;
  attendanceDetailController?.abort();
  const controller = new AbortController();
  attendanceDetailController = controller;
  selectedAttendanceRow.value = row;
  attendanceDayDetails.value = [];
  attendanceDetailIndex.value = 0;
  attendanceDetailError.value = '';
  detailDrawerVisible.value = true;
  // ID trong lịch sử thuộc bảng công cũ. Chỉ tra chi tiết bảng mới bằng ID từ kết quả mới.
  if (summary.value?.nguonKetQua !== 'MOI' || row.bangChamCongNgayId == null) {
    attendanceDetailLoading.value = false;
    return;
  }
  attendanceDetailLoading.value = true;
  try {
    const detail = await getDailyAttendanceDetail(row.bangChamCongNgayId, controller.signal);
    if (!controller.signal.aborted && periodId.value === id) attendanceDayDetails.value = [detail];
  } catch (error) {
    if (!controller.signal.aborted) attendanceDetailError.value = getApiErrorMessage(error);
  } finally {
    if (!controller.signal.aborted) attendanceDetailLoading.value = false;
  }
}
function closeAttendanceDetail() {
  detailDrawerVisible.value = false;
  attendanceDetailController?.abort();
  attendanceDetailController = undefined;
  attendanceDetailLoading.value = false;
}
async function retryAttendanceDetail() {
  const row = selectedAttendanceRow.value;
  if (!row) return;
  await openAttendanceDetail(row);
}

watch(detailDrawerVisible, (visible) => {
  if (!visible) {
    attendanceDetailController?.abort();
    attendanceDetailController = undefined;
  }
});
onUnmounted(() => {
  attendanceDetailController?.abort();
  positionsController.abort();
});

async function loadReferenceData() {
  loadingPeriods.value = true;
  loadingDepartments.value = true;
  const [periodResponse, departmentResponse] = await Promise.allSettled([
    listPeriods({ nam: null, thang: null, trangThai: null }),
    getScheduleDepartments(),
  ]);
  if (periodResponse.status === 'fulfilled') {
    periods.value = periodResponse.value;
    if (!periods.value.some((period) => period.nam === selectedYear.value && period.thang === selectedMonth.value)) {
      const latest = periods.value[0];
      if (latest) {
        selectedYear.value = latest.nam;
        selectedMonth.value = latest.thang;
      }
    }
  } else {
    pageError.value = getApiErrorMessage(periodResponse.reason);
  }
  if (departmentResponse.status === 'fulfilled') departments.value = departmentResponse.value;
  else if (!pageError.value) pageError.value = getApiErrorMessage(departmentResponse.reason);
  loadingPeriods.value = false;
  loadingDepartments.value = false;
}

watch(periodId, async (id, _previous, onCleanup) => {
  closeAttendanceDetail();
  const controller = new AbortController();
  onCleanup(() => controller.abort());
  result.value = undefined;
  closeCheck.value = undefined;
  loadingResult.value = false;
  pageError.value = '';
  actionMessage.value = '';
  if (!id || !canRead.value) return;
  loadingResult.value = true;
  try {
    await loadCheckState(id, controller.signal);
  } catch (error) {
    if (!controller.signal.aborted && periodId.value === id) pageError.value = getApiErrorMessage(error);
  } finally {
    if (!controller.signal.aborted) loadingResult.value = false;
  }
}, { immediate: true });

onMounted(() => {
  if (!canRead.value) return;
  void loadReferenceData();
  void getDepartmentShifts(null, 'ROTATING')
    .then((shifts) => {
      shiftCatalog.value = new Map(shifts.map((shift) => [shift.id.trim().toUpperCase(), shift]));
    })
    .catch(() => { shiftCatalogUnavailable.value = true; });
  void getReconciliationPositions(positionsController.signal)
    .then((positions) => { employeePositions.value = positions; })
    .catch(() => {
      if (!positionsController.signal.aborted) positionsUnavailable.value = true;
    });
});

async function loadCheckState(id: string, signal?: AbortSignal) {
  const loaded = await getAttendanceCheckResult(id, signal);
  if (signal?.aborted || periodId.value !== id) return;
  result.value = loaded;
  closeCheck.value = undefined;
  if (selectedPeriod.value?.trangThai !== 'O') return;
  // Trạng thái nút chốt dựa trên dữ liệu hiện tại của kỳ, không dựa vào kết quả đã lưu.
  const preview = await getAttendanceCloseCheck(id, signal);
  if (!signal?.aborted && periodId.value === id) closeCheck.value = preview;
}

async function refresh() {
  if (!periodId.value || loadingResult.value || actionPending.value) return;
  pageError.value = '';
  loadingResult.value = true;
  try {
    await loadCheckState(periodId.value);
  } catch (error) {
    pageError.value = getApiErrorMessage(error);
  } finally {
    loadingResult.value = false;
  }
}

async function runCheck() {
  if (!canCheck.value) return;
  const id = periodId.value;
  actionPending.value = 'check';
  actionMessage.value = '';
  pageError.value = '';
  try {
    const response = await checkAttendanceByPeriod(id);
    await loadCheckState(id);
    actionMessage.value = response.msg || 'Đã kiểm tra công cho kỳ chấm công.';
  } catch (error) {
    pageError.value = getApiErrorMessage(error);
  } finally {
    actionPending.value = '';
  }
}

async function closePeriod() {
  if (!canClose.value) return;
  const id = periodId.value;
  actionPending.value = 'close';
  actionMessage.value = '';
  pageError.value = '';
  try {
    closeCheck.value = undefined;
    const updated = await changePeriodState(id, 'close', 'O');
    periods.value = periods.value.map((period) => String(period.id) === id ? updated : period);
    await loadCheckState(id);
    actionMessage.value = 'Đã chốt công cho kỳ chấm công.';
  } catch (error) {
    pageError.value = getApiErrorMessage(error);
  } finally {
    actionPending.value = '';
  }
}
</script>

<template>
  <main class="recon-workspace phase-one-recon">
    <header class="rc-header">
      <div>
        <p class="rc-eyebrow"><i class="pi pi-clock" aria-hidden="true" /> Chấm công</p>
        <h1>Đối soát &amp; Chốt công</h1>
        <p class="rc-muted">Kiểm tra kết quả công theo kỳ và bộ phận.</p>
      </div>
      <AppButton
        label="Làm mới"
        icon="pi pi-refresh"
        outlined
        :disabled="loadingPeriods || loadingResult || !!actionPending"
        @click="refresh"
      />
    </header>

    <section v-if="!canRead" class="rc-card rc-state" role="status">
      <i class="pi pi-lock" aria-hidden="true" />
      <div><strong>Không có quyền xem đối soát công</strong><p>Quyền đọc hiện dành cho Admin và HR Staff.</p></div>
    </section>

    <template v-else>
      <section class="rc-card phase-one-filters" aria-label="Bộ lọc đối soát công">
        <label class="rc-field" for="check-year">
          <span>Năm</span>
          <select id="check-year" v-model.number="selectedYear" :disabled="loadingPeriods || !periods.length">
            <option v-for="year in years" :key="year" :value="year">{{ year }}</option>
          </select>
        </label>
        <label class="rc-field" for="check-month">
          <span>Tháng</span>
          <select id="check-month" v-model.number="selectedMonth" :disabled="loadingPeriods || !periods.length">
            <option v-for="month in months" :key="month" :value="month">Tháng {{ String(month).padStart(2, '0') }}</option>
          </select>
        </label>
        <label class="rc-field" for="check-department">
          <span>Bộ phận</span>
          <select id="check-department" v-model="selectedDepartment" :disabled="loadingDepartments">
            <option value="">Tất cả bộ phận</option>
            <option v-for="department in departments" :key="department.code" :value="department.code">
              {{ department.name }}
            </option>
          </select>
        </label>
        <div class="phase-one-selected-period">
          <span>Kỳ đang xem</span>
          <strong>{{ selectedPeriod ? periodLabel(selectedPeriod) : 'Chưa có kỳ chấm công' }}</strong>
          <small v-if="selectedPeriod">{{ date(selectedPeriod.tuNgay) }} – {{ date(selectedPeriod.denNgay) }}</small>
        </div>
      </section>

      <div v-if="pageError" class="rc-banner rc-error" role="alert">{{ pageError }}</div>
      <div v-if="actionMessage" class="rc-banner phase-one-success" role="status">{{ actionMessage }}</div>

      <section class="rc-card rc-panel phase-one-summary" aria-label="Tổng hợp kết quả kiểm tra công">
        <header class="rc-panel-head">
          <div>
            <p class="rc-eyebrow">Kết quả theo kỳ</p>
            <h2>Tổng hợp kiểm tra công</h2>
          </div>
          <span v-if="closeCheck" class="rc-badge" :class="closeCheck.sanSangChotCong ? 'success' : 'info'">
            {{ closeCheck.sanSangChotCong ? 'Sẵn sàng chốt công' : 'Chưa sẵn sàng chốt công' }}
          </span>
        </header>
        <p v-if="loadingResult" class="rc-state" role="status"><i class="pi pi-spin pi-spinner" /> Đang tải kết quả kiểm tra…</p>
        <p v-else-if="!periodId" class="rc-state">Không tìm thấy kỳ chấm công cho tháng/năm đã chọn.</p>
        <p v-else-if="!summary" class="rc-state">Kỳ này chưa có kết quả kiểm tra công.</p>
        <div v-else class="phase-one-metrics">
          <div><span>Tổng nhân viên</span><strong>{{ number(summary.tongSoNhanVien) }}</strong></div>
          <div><span>Công đạt</span><strong>{{ number(summary.tongCongDat) }}</strong></div>
          <div><span>Công không đạt</span><strong>{{ number(summary.tongCongKhongDat) }}</strong></div>
          <div><span>Công hành chính</span><strong>{{ number(summary.tongSoCongHanhChinh) }}</strong></div>
          <div><span>Công xoay ca</span><strong>{{ number(summary.tongSoCongXoayCa) }}</strong></div>
          <div v-if="summary.soCongCanBoSung != null"><span>Cần bổ sung công</span><strong>{{ number(summary.soCongCanBoSung) }}</strong></div>
          <div v-if="summary.soCongCanBoSungTangCa != null"><span>Cần bổ sung tăng ca</span><strong>{{ number(summary.soCongCanBoSungTangCa) }}</strong></div>
          <div v-if="summary.soCongCanLogPhep != null"><span>Cần log phép</span><strong>{{ number(summary.soCongCanLogPhep) }}</strong></div>
          <div><span>Lần kiểm tra</span><strong>{{ number(summary.chayKiemTraLanThu) }}</strong></div>
          <div><span>Ngày chốt kỳ</span><strong>{{ date(summary.ngayChotKyChamCong) }}</strong></div>
          <div><span>Kiểm tra gần nhất</span><strong>{{ date(summary.ngayKiemTraGanNhat || summary.ngayKiemTra) }}</strong></div>
        </div>
      </section>

      <section class="rc-card rc-panel phase-one-details" aria-label="Chi tiết kết quả kiểm tra công">
        <header class="rc-panel-head">
          <div>
            <p class="rc-eyebrow">{{ number(activeDetails.length) }} bản ghi công</p>
            <h2>Lịch kết quả đối soát</h2>
          </div>
          <div class="phase-one-actions">
            <AppButton
              label="Kiểm tra công"
              icon="pi pi-search"
              :loading="actionPending === 'check'"
              :disabled="!canCheck"
              @click="runCheck"
            />
            <AppButton
              label="Chốt công"
              icon="pi pi-lock"
              severity="success"
              :loading="actionPending === 'close'"
              :disabled="!canClose"
              @click="closePeriod"
            />
          </div>
        </header>
        <p v-if="summary && summary.ngayChotKyChamCong !== null" class="rc-muted phase-one-hint">
          Kỳ đã có ngày chốt nên không thể chạy kiểm tra công thêm.
        </p>
        <p v-else-if="closeCheck && !closeCheck.sanSangChotCong" class="rc-muted phase-one-hint" role="status">
          {{ closeCheck.lyDo }}
          <span v-if="closeCheck.soDongBiChan && closeCheck.soPhanCaThieuCong">
            Còn {{ closeCheck.soPhanCaThieuCong }} phân ca thiếu dòng công.
          </span>
        </p>
        <div class="phase-one-tabs" role="tablist" aria-label="Nhóm kết quả đối soát">
          <button
            id="passed-results-tab"
            class="phase-one-tab-passed"
            type="button"
            role="tab"
            :aria-selected="activeResultTab === 'passed'"
            aria-controls="reconciliation-results-panel"
            :class="{ 'is-active': activeResultTab === 'passed' }"
            @click="activeResultTab = 'passed'"
          >
            <i class="pi pi-check-circle" aria-hidden="true" /> Công đạt
            <span class="phase-one-tab-count">{{ number(passedDetails.length) }}</span>
          </button>
          <button
            id="abnormal-results-tab"
            class="phase-one-tab-abnormal"
            type="button"
            role="tab"
            :aria-selected="activeResultTab === 'abnormal'"
            aria-controls="reconciliation-results-panel"
            :class="{ 'is-active': activeResultTab === 'abnormal' }"
            @click="activeResultTab = 'abnormal'"
          >
            <i class="pi pi-exclamation-triangle" aria-hidden="true" /> Công bất thường
            <span class="phase-one-tab-count">{{ number(abnormalDetails.length) }}</span>
          </button>
        </div>
        <div
          id="reconciliation-results-panel"
          class="phase-one-tab-panel"
          role="tabpanel"
          :aria-labelledby="activeResultTab === 'passed' ? 'passed-results-tab' : 'abnormal-results-tab'"
        >
          <p v-if="loadingResult" class="rc-state" role="status">Đang tải lịch đối soát…</p>
          <ReconciliationCalendar
            v-else-if="periodId"
            :key="[periodId, selectedDepartment, activeResultTab].join(':')"
            :rows="activeDetails"
            :period-rows="result?.chiTiet.items"
            :positions="employeePositions"
            :shifts="shiftCatalog"
            :year="selectedYear"
            :month="selectedMonth"
            :status="activeResultTab"
            :format-date="date"
            @detail="openAttendanceDetail"
          />
          <p v-else class="rc-state">Chưa có kỳ chấm công cho tháng đã chọn.</p>
          <p v-if="shiftCatalogUnavailable && activeDetails.length" class="rc-muted phase-one-hint">
            Chưa tải được danh mục ký hiệu ca.
          </p>
          <p v-if="positionsUnavailable && activeDetails.length" class="rc-muted phase-one-hint">
            Chưa tải được chức vụ từ danh mục nhân viên.
          </p>
        </div>
      </section>
    </template>

    <AppDrawer
      v-model:visible="detailDrawerVisible"
      position="right"
      header="Chi tiết bảng chấm công ngày"
      :style="{ width: 'min(820px, 100vw)', maxWidth: '100vw' }"
      :close-button-props="{ 'aria-label': 'Đóng chi tiết chấm công' }"
      class="phase-one-detail-drawer"
    >
      <template v-if="selectedAttendanceRow">
        <div class="phase-one-drawer-layout">
          <div class="phase-one-drawer-info">
            <header class="phase-one-drawer-person">
              <div class="phase-one-person-heading">
                <span class="phase-one-person-icon" aria-hidden="true">
                  <i class="pi pi-user" />
                </span>
                <div>
                  <h2>{{ selectedAttendanceRow.hoTen || selectedAttendanceRow.maNhanVien }}</h2>
                  <div class="phase-one-person-meta">
                    <span>{{ selectedAttendanceRow.maNhanVien }}</span>
                    <span v-if="selectedAttendanceRow.tenBoPhan || selectedAttendanceRow.maBoPhan">
                      {{ selectedAttendanceRow.tenBoPhan || selectedAttendanceRow.maBoPhan }}
                    </span>
                    <span><i class="pi pi-calendar" aria-hidden="true" /> {{ date(selectedAttendanceRow.ngayChamCong) }}</span>
                  </div>
                </div>
              </div>
              <ul v-if="selectedRowCodes.length" class="phase-one-person-codes">
                <li v-if="selectedAttendanceRow.maLoi?.trim()" class="phase-one-code-label is-error">
                  <strong>{{ selectedAttendanceRow.maLoi }}</strong>
                  <span>{{ selectedAttendanceRow.noiDungQuyTac || '—' }}</span>
                </li>
                <li v-if="selectedAttendanceRow.maCanhBao?.trim()" class="phase-one-code-label is-warning">
                  <strong>{{ selectedAttendanceRow.maCanhBao }}</strong>
                  <span>{{ selectedAttendanceRow.noiDungQuyTac || '—' }}</span>
                </li>
              </ul>
            </header>

            <p v-if="attendanceDetailLoading" class="rc-state" role="status">
              <i class="pi pi-spin pi-spinner" aria-hidden="true" /> Đang tải chi tiết chấm công…
            </p>
            <div v-else-if="attendanceDetailError" class="rc-banner rc-error" role="alert">
              {{ attendanceDetailError }}
              <AppButton label="Thử lại" icon="pi pi-refresh" outlined @click="retryAttendanceDetail" />
            </div>
            <p v-else-if="summary?.nguonKetQua === 'CU'" class="rc-state">Kết quả lịch sử theo bảng công cũ.</p>
            <p v-else-if="!attendanceDayDetail" class="rc-state">Chưa có bảng chấm công ngày cho dòng đối soát này.</p>
            <div v-else class="phase-one-detail-groups">
              <label v-if="attendanceDayDetails.length > 1">
                Phân công ca
                <select v-model.number="attendanceDetailIndex">
                  <option v-for="(detail, index) in attendanceDayDetails" :key="detail.id" :value="index">
                    {{ detail.maCa || 'Không có mã ca' }} · {{ detail.bangPhanCaId == null ? 'Dòng công #' + detail.id : '#' + detail.bangPhanCaId }}
                  </option>
                </select>
              </label>
              <AttendanceShiftComparison :detail="attendanceDayDetail" />
              <section v-for="(group, index) in attendanceDetailSections" :key="group.title" class="phase-one-detail-group">
                <h3 :id="'phase-one-detail-heading-' + index">{{ group.title }}</h3>
                <table class="phase-one-detail-table" :aria-labelledby="'phase-one-detail-heading-' + index">
                  <thead>
                    <tr>
                      <th scope="col">Hạng mục</th>
                      <th scope="col">Giá trị</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="item in group.fields" :key="item.label">
                      <th scope="row">{{ item.label }}</th>
                      <td v-if="typeof item.value === 'boolean'">
                        {{ item.value ? item.trueLabel : item.falseLabel }}
                      </td>
                      <td v-else>{{ item.value === '' ? '—' : item.value ?? '—' }}</td>
                    </tr>
                  </tbody>
                </table>
              </section>
            </div>
          </div>

          <div class="phase-one-drawer-actions">
            <AppButton
              v-if="showSupplementWork"
              label="Bổ sung công"
              icon="pi pi-plus-circle"
              outlined
              disabled
              title="Chưa tích hợp API bổ sung công"
            />
            <AppButton
              v-if="showSupplementLeaveLog"
              label="Log nghỉ phép"
              icon="pi pi-calendar"
              outlined
              disabled
              title="Chưa tích hợp API log nghỉ phép"
            />
            <AppButton
              v-if="selectedAttendanceRow.boSungTangCa"
              label="Bổ sung tăng ca"
              icon="pi pi-clock"
              outlined
              disabled
              title="Chưa tích hợp nguồn tăng ca với kết quả kiểm tra công này"
            />
            <AppButton label="In phiếu chấm công" icon="pi pi-print" text disabled title="Sẽ phát triển sau" />
            <AppButton label="Gửi email" icon="pi pi-envelope" text disabled title="Sẽ phát triển sau" />
            <AppButton class="phase-one-drawer-close" label="Đóng" icon="pi pi-times" severity="secondary" @click="closeAttendanceDetail" />
          </div>
        </div>
      </template>
    </AppDrawer>
  </main>
</template>
