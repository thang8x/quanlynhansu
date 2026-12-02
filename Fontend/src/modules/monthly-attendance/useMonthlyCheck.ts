import { computed, onBeforeUnmount, ref, watch, type Ref } from 'vue';
import { getPeriod } from '@/modules/attendance-periods/period.service';
import type { AttendancePeriod } from '@/modules/attendance-periods/period.types';
import {
  getAttendanceCheckResult,
  getAttendanceCloseCheck,
  runNewAttendanceCheck,
  type AttendanceCheckResult,
  type AttendanceCloseCheck,
} from '@/modules/attendance-reconciliation/phase-one.service';
import { getApiErrorMessage } from '@/utils/error-message';
import { useToast } from '@/composables/useToast';

export function useMonthlyCheck(
  period: Ref<AttendancePeriod | null>,
  workflow: Ref<string | number>,
  canEdit: () => boolean,
) {
  const toast = useToast();
  const freshPeriod = ref<AttendancePeriod>();
  const result = ref<AttendanceCheckResult>();
  const readiness = ref<AttendanceCloseCheck>();
  const errors = ref<string[]>([]);
  const readinessError = ref('');
  const loading = ref(false);
  const checking = ref(false);
  let request: AbortController | undefined;
  let disposed = false;

  const isOpenForCheck = (row: AttendancePeriod) =>
    row.ngayChot == null && !['C', 'L'].includes(row.trangThai);
  const closeReady = computed(() =>
    Boolean(
      period.value &&
      !loading.value &&
      !checking.value &&
      readiness.value?.sanSangChotCong === true &&
      String(readiness.value.kyChamCongId) === String(period.value.id) &&
      Number(readiness.value.soDongBiChan) === 0 &&
      Number(readiness.value.soPhanCaThieuCong) === 0,
    ),
  );
  const canRun = computed(() =>
    Boolean(
      !loading.value &&
      !checking.value &&
      canEdit() &&
      freshPeriod.value &&
      period.value &&
      String(freshPeriod.value.id) === String(period.value.id) &&
      isOpenForCheck(freshPeriod.value),
    ),
  );

  async function refresh(includeResult = workflow.value === 'check') {
    if (disposed) return;
    request?.abort();
    const id = period.value?.id;
    readiness.value = undefined;
    readinessError.value = '';
    errors.value = [];
    freshPeriod.value = undefined;
    result.value = undefined;
    loading.value = id != null;
    if (id == null) return;

    request = new AbortController();
    const { signal } = request;
    const loadReadiness = getAttendanceCloseCheck(String(id), signal)
      .then((value) => {
        if (!signal.aborted) readiness.value = value;
      })
      .catch((error) => {
        if (!signal.aborted) readinessError.value = getApiErrorMessage(error);
      });
    if (includeResult) {
      const recordError = (error: unknown) => {
        if (!signal.aborted) errors.value.push(getApiErrorMessage(error));
      };
      await Promise.all([
        getPeriod(id)
          .then((value) => {
            if (!signal.aborted) freshPeriod.value = value;
          })
          .catch(recordError),
        getAttendanceCheckResult(String(id), signal)
          .then((value) => {
            if (!signal.aborted) result.value = value;
          })
          .catch(recordError),
        loadReadiness,
      ]);
    } else await loadReadiness;
    if (!signal.aborted) loading.value = false;
  }

  async function run() {
    const id = period.value?.id;
    if (id == null || !canRun.value) return;
    checking.value = true;
    readiness.value = undefined;
    try {
      const latest = await getPeriod(id);
      if (disposed || String(period.value?.id) !== String(id) || !canEdit()) return;
      if (String(latest.id) !== String(id) || !isOpenForCheck(latest))
        throw new Error('Kỳ đã chốt, bị khóa hoặc đã thay đổi.');
      const message = await runNewAttendanceCheck(id);
      if (!disposed) toast.success(message || 'Đã kiểm tra công theo kỳ.');
    } catch (error) {
      if (!disposed) toast.error(error);
    } finally {
      await refresh(true);
      checking.value = false;
    }
  }

  watch([() => period.value?.id, () => workflow.value === 'check'], ([id, active], [oldId]) => {
    if (!checking.value && (active || id !== oldId)) void refresh(active);
  });
  onBeforeUnmount(() => {
    disposed = true;
    request?.abort();
  });
  return {
    freshPeriod,
    result,
    readiness,
    errors,
    readinessError,
    loading,
    checking,
    closeReady,
    canRun,
    refresh,
    run,
  };
}
