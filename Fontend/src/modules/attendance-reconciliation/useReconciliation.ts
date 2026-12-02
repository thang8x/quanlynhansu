import { computed, reactive, ref, shallowRef, watch } from 'vue';
import { useRoute, useRouter, type LocationQueryValue } from 'vue-router';
import { exactPeriodId, listPeriods } from '@/modules/attendance-periods/period.service';
import { getApiErrorMessage } from '@/utils/error-message';
import { calculateMonthlyAttendance } from './monthly-calculation.service';
import {
  getRun,
  listExceptions,
  listHistory,
  listIssues,
  listRules,
  listRuns,
  listScheduleOverlaps,
  type IssueFilter,
} from './reconciliation.service';

function useRead<K, T>(key: () => K | null, load: (value: K, signal: AbortSignal) => Promise<T>) {
  const data = shallowRef<T>();
  const loading = ref(false);
  const error = ref('');
  const version = ref(0);
  const selection = computed(key);
  watch(
    [selection, version],
    async ([value], [previous], onCleanup) => {
      const request = new AbortController();
      onCleanup(() => request.abort());
      if (value !== previous) data.value = undefined;
      error.value = '';
      loading.value = value !== null;
      if (value === null) return;
      try {
        const result = await load(value, request.signal);
        if (!request.signal.aborted) data.value = result;
      } catch (cause) {
        if (!request.signal.aborted) error.value = getApiErrorMessage(cause);
      } finally {
        if (!request.signal.aborted) loading.value = false;
      }
    },
    { immediate: true },
  );
  return reactive({ data, loading, error, reload: () => version.value++ });
}

function queryId(value: LocationQueryValue | LocationQueryValue[] | undefined) {
  if (typeof value !== 'string') return '';
  try {
    return exactPeriodId(value);
  } catch {
    return '';
  }
}

export function useReconciliation(canRead: () => boolean) {
  const route = useRoute();
  const router = useRouter();
  const step = computed(() => {
    const value = Number(route.query.step);
    return Number.isInteger(value) && value >= 1 && value <= 6 ? value : 3;
  });
  function updateQuery(query: Record<string, string | undefined>) {
    void router.replace({ query: { ...route.query, ...query } });
  }

  const periods = useRead(
    () => (canRead() ? true : null),
    () => listPeriods({ nam: null, thang: null, trangThai: null }),
  );
  const period = computed(() => {
    const id = queryId(route.query.kyChamCongId);
    return periods.data?.find((item) => String(item.id) === id) ?? periods.data?.[0];
  });
  const periodId = computed(() => (period.value ? String(period.value.id) : ''));
  const scheduleOverlaps = useRead(
    () => (step.value === 1 && periodId.value ? periodId.value : null),
    listScheduleOverlaps,
  );

  const runPage = ref(1);
  const issuePage = ref(1);
  const exceptionPage = ref(1);
  const historyPage = ref(1);
  const showExceptions = ref(false);
  const showHistory = ref(false);
  const issueFilter = shallowRef<IssueFilter>({ onlyBlocking: false });
  const runs = useRead(
    () => (periodId.value ? { id: periodId.value, page: runPage.value } : null),
    ({ id, page }, signal) => listRuns(id, page, signal),
  );
  const runId = computed(
    () =>
      queryId(route.query.doiSoatCongId) ||
      (runs.data?.items[0] ? String(runs.data.items[0].id) : ''),
  );
  const detail = useRead(
    () => (periodId.value && runId.value ? { id: runId.value, period: periodId.value } : null),
    async ({ id, period }, signal) => {
      const result = await getRun(id, signal);
      if (String(result.lanChay.kyChamCongId) !== period || String(result.lanChay.id) !== id)
        throw new Error('Lần chạy không thuộc kỳ chấm công đã chọn.');
      return result;
    },
  );
  const confirmedRun = computed(() => (detail.data ? String(detail.data.lanChay.id) : ''));
  const rules = useRead(
    () => (canRead() && step.value === 3 ? true : null),
    (_, signal) => listRules(signal),
  );
  const issues = useRead(
    () =>
      confirmedRun.value && step.value === 3 && !showExceptions.value
        ? { id: confirmedRun.value, filter: issueFilter.value, page: issuePage.value }
        : null,
    ({ id, filter, page }, signal) => listIssues(id, filter, page, signal),
  );
  const exceptions = useRead(
    () =>
      confirmedRun.value && step.value === 3 && showExceptions.value
        ? { id: confirmedRun.value, page: exceptionPage.value }
        : null,
    ({ id, page }, signal) => listExceptions(id, page, signal),
  );
  const history = useRead(
    () =>
      confirmedRun.value && showHistory.value
        ? { id: confirmedRun.value, page: historyPage.value }
        : null,
    ({ id, page }, signal) => listHistory(id, page, signal),
  );

  const calculation = reactive({
    pending: false,
    error: '',
    result: undefined as Awaited<ReturnType<typeof calculateMonthlyAttendance>> | undefined,
  });
  watch(periodId, () => {
    runPage.value = 1;
    calculation.error = '';
    calculation.result = undefined;
  });
  watch([periodId, runId], () => {
    issueFilter.value = { onlyBlocking: false };
    issuePage.value = 1;
    exceptionPage.value = 1;
    historyPage.value = 1;
    showHistory.value = false;
    showExceptions.value = false;
  });
  function applyIssueFilter(filter: IssueFilter) {
    issuePage.value = 1;
    issueFilter.value = filter;
  }
  async function calculate() {
    const id = periodId.value;
    if (!id || calculation.pending) return;
    calculation.pending = true;
    calculation.error = '';
    calculation.result = undefined;
    try {
      const result = await calculateMonthlyAttendance(id);
      if (periodId.value === id) calculation.result = result;
    } catch (cause) {
      if (periodId.value === id) calculation.error = getApiErrorMessage(cause);
    } finally {
      calculation.pending = false;
    }
  }
  function refresh() {
    periods.reload();
    scheduleOverlaps.reload();
    runs.reload();
    detail.reload();
    rules.reload();
    issues.reload();
    exceptions.reload();
    history.reload();
  }

  return {
    step,
    updateQuery,
    periods,
    period,
    periodId,
    scheduleOverlaps,
    runPage,
    runs,
    runId,
    detail,
    rules,
    issues,
    exceptions,
    history,
    issuePage,
    exceptionPage,
    historyPage,
    showExceptions,
    showHistory,
    applyIssueFilter,
    calculation,
    calculate,
    refresh,
  };
}
