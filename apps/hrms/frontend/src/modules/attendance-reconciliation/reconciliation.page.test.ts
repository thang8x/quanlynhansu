import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import {
  createRenderer,
  createSSRApp,
  h,
  ssrContextKey,
  type App,
  type Component,
  type Slots,
} from 'vue';
import { renderToString } from '@vue/server-renderer';
import PrimeVue from 'primevue/config';
import { createMemoryHistory, createRouter } from 'vue-router';
import { attendanceNavigation } from '@/constants/attendance';

const api = vi.hoisted(() => ({
  periods: vi.fn(),
  runs: vi.fn(),
  overlaps: vi.fn(),
  run: vi.fn(),
  rules: vi.fn(),
  issues: vi.fn(),
  exceptions: vi.fn(),
  history: vi.fn(),
  calculate: vi.fn(),
  showDialogContent: false,
  role: 'HR Staff',
}));
vi.mock('@/composables/useAuth', () => ({ useAuth: () => ({ role: api.role }) }));
vi.mock('@/composables/usePermission', () => ({ usePermission: () => ({ can: () => true }) }));
vi.mock('@/services/graphql/apollo', () => ({ apolloClient: {} }));
vi.mock('primevue/dialog', () => ({
  default: ({ visible }: { visible: boolean }, { slots }: { slots: Slots }) =>
    visible || api.showDialogContent ? h('footer', slots.footer?.()) : null,
}));
vi.mock('@/modules/attendance-periods/period.service', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/modules/attendance-periods/period.service')>()),
  listPeriods: api.periods,
}));
vi.mock('./reconciliation.service', () => ({
  listRuns: api.runs,
  listScheduleOverlaps: api.overlaps,
  getRun: api.run,
  listRules: api.rules,
  listIssues: api.issues,
  listExceptions: api.exceptions,
  listHistory: api.history,
}));
vi.mock('./monthly-calculation.service', () => ({ calculateMonthlyAttendance: api.calculate }));
import Page from './AttendanceReconciliationWorkspace.vue';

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
const period = {
  id: '52',
  maKy: '11/2026',
  tuNgay: '2026-11-01',
  denNgay: '2026-11-30',
  trangThai: 'O',
};
const run = {
  id: '9007199254740993',
  kyChamCongId: '52',
  lanChay: 2,
  trangThai: 'COMPLETED',
  tongNhanVien: 80,
  tongBatThuong: 8,
  daChot: false,
};
const emptyPage = { items: [], pageIndex: 1, totalRecords: 0, totalPages: 0 };
let app: App | undefined;

interface PageState {
  periodId: string;
  steps: { status: string }[];
  filters: { maNhanVien: string; onlyBlocking: boolean };
  runs: { data?: { totalRecords: number } };
  calculation: { result?: { message: string } };
  confirmCalculation: boolean;
  submitFilters: () => void;
  confirm: () => void;
}

function router() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/:pathMatch(.*)*', component: { render: () => null } }],
  });
}
async function mount(url = '/attendance/reconciliation') {
  const navigation = router();
  await navigation.push(url);
  const component = { ...Page, render: () => null } as Component;
  app = renderer.createApp({ render: () => h(component) });
  app.use(PrimeVue);
  app.use(navigation);
  app.provide(ssrContextKey, {});
  app.mount({});
  const { setupState: state } = app._instance!.subTree.component as unknown as {
    setupState: PageState;
  };
  return { navigation, state };
}
beforeEach(() => {
  vi.resetAllMocks();
  api.showDialogContent = false;
  api.role = 'HR Staff';
  api.periods.mockResolvedValue([period, { ...period, id: '53' }]);
  api.runs.mockResolvedValue({ ...emptyPage, items: [run], totalRecords: 1, totalPages: 1 });
  api.overlaps.mockResolvedValue([]);
  api.run.mockResolvedValue({ lanChay: run, tongHop: [] });
  api.rules.mockResolvedValue([]);
  api.issues.mockResolvedValue(emptyPage);
  api.exceptions.mockResolvedValue(emptyPage);
  api.history.mockResolvedValue(emptyPage);
});
afterEach(() => {
  app?.unmount();
  app = undefined;
});

it('renders six steps and leaves backend-only actions unavailable', async () => {
  const navigation = router();
  await navigation.push('/attendance/reconciliation');
  const html = await renderToString(createSSRApp(Page).use(navigation).use(PrimeVue));
  expect(html).toContain('Đối soát công');
  expect(html.match(/class="rc-step"/g)).toHaveLength(6);
  expect(html).toContain('Chưa tích hợp');
  expect(html).toContain('Backend hiện chưa có API tạo hoặc chạy lần đối soát');
  expect(html).not.toContain('Kỳ dữ liệu minh họa');
  expect(api.calculate).not.toHaveBeenCalled();
});

it('does not expose the legacy workspace in the attendance menu', () => {
  expect(attendanceNavigation.some((item) => item.path === '/attendance/reconciliation')).toBe(false);
  expect(attendanceNavigation.some((item) => item.path === '/attendance/monthly')).toBe(true);
});

it('checks schedule overlaps for the selected period without requiring a reconciliation run', async () => {
  api.runs.mockResolvedValueOnce(emptyPage);
  await mount('/attendance/reconciliation?step=1&kyChamCongId=53');
  await vi.waitFor(() =>
    expect(api.overlaps).toHaveBeenCalledExactlyOnceWith('53', expect.any(AbortSignal)),
  );
  expect(api.run).not.toHaveBeenCalled();
  expect(api.calculate).not.toHaveBeenCalled();
});

it('uses the run ID for paginated issues and preserves the server closing state', async () => {
  const { state, navigation } = await mount();
  await vi.waitFor(() =>
    expect(api.issues).toHaveBeenCalledWith(
      run.id,
      { onlyBlocking: false },
      1,
      expect.any(AbortSignal),
    ),
  );
  expect(state.steps[2].status).toBe('Đã chạy xong');
  expect(state.steps[4].status).toBe('Chưa tích hợp');
  state.filters.maNhanVien = '000042';
  state.filters.onlyBlocking = true;
  state.submitFilters();
  await vi.waitFor(() =>
    expect(api.issues).toHaveBeenLastCalledWith(
      run.id,
      expect.objectContaining({ maNhanVien: '000042', onlyBlocking: true }),
      1,
      expect.any(AbortSignal),
    ),
  );
  await navigation.push('/attendance/reconciliation?step=4');
  expect(api.calculate).not.toHaveBeenCalled();
});

it('aborts requests for a previous period and does not display their result', async () => {
  let finish!: (data: typeof emptyPage) => void;
  api.runs.mockImplementationOnce(
    () =>
      new Promise((resolve) => {
        finish = resolve;
      }),
  );
  const { state, navigation } = await mount();
  await vi.waitFor(() => expect(api.runs).toHaveBeenCalledTimes(1));
  const previousSignal: AbortSignal = api.runs.mock.calls[0][2];
  api.runs.mockResolvedValueOnce(emptyPage);
  await navigation.push('/attendance/reconciliation?kyChamCongId=53');
  await vi.waitFor(() => expect(previousSignal.aborted).toBe(true));
  finish({ ...emptyPage, totalRecords: 19 });
  await vi.waitFor(() => expect(state.runs.data?.totalRecords).toBe(0));
  expect(api.run).not.toHaveBeenCalled();
});

it('never queries reconciliation for a role the backend does not authorize', async () => {
  api.role = 'HOD';
  await mount();
  expect(api.periods).not.toHaveBeenCalled();
  expect(api.rules).not.toHaveBeenCalled();
});

it('renders the calculation confirmation button in the dialog footer', async () => {
  api.showDialogContent = true;
  const navigation = router();
  await navigation.push('/attendance/reconciliation?step=2');
  const html = await renderToString(createSSRApp(Page).use(navigation).use(PrimeVue));
  const footer = html.match(/<footer>([\s\S]*?)<\/footer>/)?.[1];
  expect(footer).toMatch(/<button\b[^>]*aria-label="Xác nhận tính công"/i);
});

it('uses the selected period and blocks duplicate calculation confirmation', async () => {
  let finish!: (data: unknown) => void;
  api.calculate.mockImplementation(
    () =>
      new Promise((resolve) => {
        finish = resolve;
      }),
  );
  const { state } = await mount('/attendance/reconciliation?step=2&kyChamCongId=53');
  await vi.waitFor(() => expect(state.periodId).toBe('53'));
  state.confirm();
  expect(api.calculate).not.toHaveBeenCalled();
  state.confirmCalculation = true;
  state.confirm();
  state.confirm();
  expect(api.calculate).toHaveBeenCalledExactlyOnceWith('53');
  finish({ isResults: true, data: { result: 0, msg: 'Đã tính công.' }, message: 'Đã tính công.' });
  await vi.waitFor(() => expect(state.calculation.result?.message).toBe('Đã tính công.'));
});
