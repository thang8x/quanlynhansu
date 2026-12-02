import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createRenderer, nextTick, ssrContextKey, type App } from 'vue';
import type { AttendancePeriod } from '@/modules/attendance-periods/period.types';
import Page from './MonthlyAttendancePage.vue';

const api = vi.hoisted(() => ({
  listPeriods: vi.fn(),
  getPeriod: vi.fn(),
  getAttendanceCheckResult: vi.fn(),
  getAttendanceCloseCheck: vi.fn(),
  runNewAttendanceCheck: vi.fn(),
  changePeriodState: vi.fn(),
  getDailyAttendance: vi.fn(),
  getMonthlyAttendance: vi.fn(),
  prepareCalculation: vi.fn(),
  executeCalculation: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
  allowClose: true,
  route: { query: { tab: 'close' } },
}));
vi.mock('vue-router', () => ({
  useRoute: () => api.route,
  onBeforeRouteLeave: vi.fn(),
  onBeforeRouteUpdate: vi.fn(),
}));
vi.mock('@/services/modules/employee.service', () => ({
  employeeService: { list: async () => [] },
}));
vi.mock('@/stores/permission.store', () => ({ usePermissionStore: () => ({ can: () => true }) }));
vi.mock('@/modules/attendance-periods/usePeriodPermissions', () => ({
  usePeriodPermissions: () => ({ canClose: { value: api.allowClose } }),
}));
vi.mock('@/modules/attendance-periods/period.service', () => ({
  listPeriods: api.listPeriods,
  getPeriod: api.getPeriod,
  changePeriodState: api.changePeriodState,
}));
vi.mock('@/composables/useToast', () => ({
  useToast: () => ({ success: api.success, error: api.error }),
}));
vi.mock('@/modules/attendance-reconciliation/phase-one.service', () => ({
  getAttendanceCheckResult: api.getAttendanceCheckResult,
  getAttendanceCloseCheck: api.getAttendanceCloseCheck,
  runNewAttendanceCheck: api.runNewAttendanceCheck,
}));
vi.mock('./monthly.service', () => ({
  prepareCalculation: api.prepareCalculation,
  executeCalculation: api.executeCalculation,
  getDailyAttendance: api.getDailyAttendance,
  getMonthlyAttendance: api.getMonthlyAttendance,
}));

const period: Pick<AttendancePeriod, 'id' | 'maKy' | 'trangThai'> = {
  id: '9007199254740993',
  maKy: 'KY-THANG',
  trangThai: 'O',
};
const renderer = createRenderer<object, object>({
  createElement: () => ({}),
  createText: () => ({}),
  createComment: () => ({}),
  setText: () => {},
  setElementText: () => {},
  patchProp: () => {},
  insert: () => {},
  remove: () => {},
  parentNode: () => null,
  nextSibling: () => null,
});
let app: App | undefined;
async function mount() {
  app = renderer.createApp({ ...Page, render: () => null });
  app.provide(ssrContextKey, {});
  app.mount({});
  await nextTick();
  return (
    app._instance as unknown as {
      setupState: {
        openCalculation(): Promise<void>;
        calculate(): Promise<void>;
        acknowledged: boolean;
        runCheck(): Promise<void>;
        canRunCheck: boolean;
        closeReady: boolean;
        openClose(): void;
        confirmClose(): Promise<void>;
        closeOpen: boolean;
        closeAcknowledged: boolean;
        canClose: boolean;
        draft: { thang: number };
        period: typeof period;
      };
    }
  ).setupState;
}
beforeEach(() => {
  vi.resetAllMocks();
  api.allowClose = true;
  api.route.query.tab = 'close';
  api.listPeriods.mockResolvedValue([period]);
  api.getPeriod.mockResolvedValue({ ...period, ngayChot: null });
  api.getAttendanceCheckResult.mockResolvedValue({ chiTiet: { items: [] }, tongHop: null });
  api.getAttendanceCloseCheck.mockResolvedValue({
    kyChamCongId: period.id,
    sanSangChotCong: true,
    soDongBiChan: 0,
    soPhanCaThieuCong: 0,
  });
  api.getDailyAttendance.mockResolvedValue([]);
  api.getMonthlyAttendance.mockResolvedValue([]);
  vi.stubGlobal('document', { addEventListener: vi.fn(), removeEventListener: vi.fn() });
  vi.stubGlobal('window', { addEventListener: vi.fn(), removeEventListener: vi.fn() });
});
afterEach(() => {
  app?.unmount();
  app = undefined;
  vi.unstubAllGlobals();
});

it.each([true, false])(
  'reports mutation completion (%s) before reloading the same period',
  async (isResults) => {
    api.route.query.tab = '';
    const calls: string[] = [];
    api.getMonthlyAttendance.mockImplementation(async () => {
      calls.push('query');
      return [];
    });
    api.prepareCalculation.mockResolvedValue({ periodId: period.id });
    api.executeCalculation.mockImplementation(async () => {
      calls.push('mutation');
      return { isResults, message: 'Kết quả máy chủ' };
    });
    api.success.mockImplementation(() => calls.push('success'));
    api.error.mockImplementation(() => calls.push('error'));
    const state = await mount();
    await vi.waitFor(() => expect(api.getMonthlyAttendance).toHaveBeenCalledTimes(1));
    expect(api.getMonthlyAttendance).toHaveBeenLastCalledWith(expect.any(Object), period.id);
    await state.openCalculation();
    expect(api.prepareCalculation).toHaveBeenCalledWith(
      'month',
      expect.objectContaining({ periodId: period.id }),
    );
    await state.calculate();
    expect(api.executeCalculation).not.toHaveBeenCalled();
    state.acknowledged = true;
    await state.calculate();
    expect(calls).toEqual(['query', 'mutation', isResults ? 'success' : 'error', 'query']);
    expect(api.getMonthlyAttendance).toHaveBeenLastCalledWith(expect.any(Object), period.id);
  },
);

it('blocks calculation if a close timestamp exists even if the period code still says open', async () => {
  api.route.query.tab = '';
  api.listPeriods.mockResolvedValue([{ ...period, ngayChot: '2026-10-31T12:00:00Z' }]);
  const state = await mount();
  await state.openCalculation();
  expect(api.prepareCalculation).not.toHaveBeenCalled();
  expect(api.executeCalculation).not.toHaveBeenCalled();
});

it('loads saved check results for the selected period without running a mutation', async () => {
  api.route.query.tab = 'check';
  await mount();
  await vi.waitFor(() => expect(api.getAttendanceCheckResult).toHaveBeenCalledOnce());
  expect(api.getAttendanceCheckResult).toHaveBeenCalledWith(period.id, expect.any(AbortSignal));
  expect(api.getDailyAttendance).not.toHaveBeenCalled();
  expect(api.runNewAttendanceCheck).not.toHaveBeenCalled();
});

it('reloads saved results after checking the selected period', async () => {
  api.route.query.tab = 'check';
  api.runNewAttendanceCheck.mockResolvedValue('OK');
  const state = await mount();
  await vi.waitFor(() => expect(state.canRunCheck).toBe(true));
  await state.runCheck();
  expect(api.runNewAttendanceCheck).toHaveBeenCalledWith(period.id);
  expect(api.getAttendanceCheckResult).toHaveBeenCalledTimes(2);
  expect(api.runNewAttendanceCheck.mock.invocationCallOrder[0]).toBeLessThan(
    api.getAttendanceCheckResult.mock.invocationCallOrder[1],
  );
});

it('blocks checking when period detail reports a close date', async () => {
  api.getPeriod.mockResolvedValue({ ...period, ngayChot: '2026-11-15' });
  const state = await mount();
  await vi.waitFor(() => expect(api.getPeriod).toHaveBeenCalled());
  await state.runCheck();
  expect(api.runNewAttendanceCheck).not.toHaveBeenCalled();
});

it('blocks a close when a fresh readiness check detects a blocking row', async () => {
  const state = await mount();
  await vi.waitFor(() => expect(state.canClose).toBe(true));
  api.getAttendanceCloseCheck.mockResolvedValue({
    kyChamCongId: period.id,
    sanSangChotCong: false,
    soDongBiChan: 1,
    soPhanCaThieuCong: 0,
  });
  state.openClose();
  state.closeAcknowledged = true;
  await state.confirmClose();
  expect(api.changePeriodState).not.toHaveBeenCalled();
  expect(state.closeReady).toBe(false);
});

it('requires confirmation and submits only one close request for the selected whole period', async () => {
  let finish!: (updated: typeof period) => void;
  api.changePeriodState.mockImplementationOnce(
    () =>
      new Promise((resolve) => {
        finish = resolve;
      }),
  );
  const state = await mount();
  expect(api.getDailyAttendance).not.toHaveBeenCalled();
  await vi.waitFor(() => expect(state.canClose).toBe(true));
  state.openClose();
  await state.confirmClose();
  expect(api.changePeriodState).not.toHaveBeenCalled();
  state.closeAcknowledged = true;
  const request = state.confirmClose();
  await state.confirmClose();
  await vi.waitFor(() =>
    expect(api.changePeriodState).toHaveBeenCalledExactlyOnceWith(period.id, 'close', 'O'),
  );
  finish({ ...period, trangThai: 'C' });
  await request;
  expect(state.period.trangThai).toBe('C');
  expect(state.closeOpen).toBe(false);
  expect(state.canClose).toBe(false);
});

it('blocks close when the month is changed but not applied', async () => {
  const state = await mount();
  state.draft.thang = state.draft.thang === 12 ? 1 : state.draft.thang + 1;
  state.openClose();
  expect(state.closeOpen).toBe(false);
  expect(api.changePeriodState).not.toHaveBeenCalled();
});

it.each(['permission', 'ambiguous', 'locked'])('blocks close for %s', async (reason) => {
  if (reason === 'permission') api.allowClose = false;
  if (reason === 'ambiguous') api.listPeriods.mockResolvedValue([period, { ...period, id: '15' }]);
  if (reason === 'locked') api.listPeriods.mockResolvedValue([{ ...period, trangThai: 'L' }]);
  const state = await mount();
  state.openClose();
  expect(state.closeOpen).toBe(false);
  expect(api.changePeriodState).not.toHaveBeenCalled();
});
