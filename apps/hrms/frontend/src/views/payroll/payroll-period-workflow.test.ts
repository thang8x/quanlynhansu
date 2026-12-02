import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createRenderer, h, ssrContextKey, type App, type Component } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import PrimeVue from 'primevue/config';
import type { PayrollPeriod, PayrollStatus } from '@/services/modules/payroll-period.service';

const api = vi.hoisted(() => ({
  get: vi.fn(),
  attendance: vi.fn(),
  save: vi.fn(),
  change: vi.fn(),
  can: true,
}));
vi.mock('@/services/modules/record.service', () => ({ recordService: {} }));
vi.mock('@/services/graphql/apollo', () => ({ apolloClient: {} }));
vi.mock('@/composables/usePermission', () => ({ usePermission: () => ({ can: () => api.can }) }));
vi.mock('@/composables/useConfirm', () => ({ useConfirm: () => (accept: () => void) => accept() }));
vi.mock('@/services/modules/payroll-period.service', async (original) => ({
  ...(await original<typeof import('@/services/modules/payroll-period.service')>()),
  getPayrollPeriod: api.get,
  getPayrollAttendancePeriod: api.attendance,
  savePayrollPeriod: api.save,
  changePayrollStatus: api.change,
}));
vi.mock('@/modules/attendance-periods/period.service', () => ({
  getPeriod: async () => ({
    id: '5',
    maKy: '2026-11',
    tuNgay: '2026-10-21',
    denNgay: '2026-11-20',
  }),
}));
vi.mock('./payroll-preview', async (original) => ({
  ...(await original<typeof import('./payroll-preview')>()),
  loadPayrollPreview: async () => ({ rows: [], periods: [] }),
  readPreview: () => ({}),
  savePreview: () => {},
}));
import Page from './PayrollWorkspaceView.vue';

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
interface State {
  payroll: PayrollPeriod | null;
  periodLoading: boolean;
  periodError: string;
  saveSettings: (currency: string) => Promise<void>;
  requestPayrollStatus: (status: PayrollStatus) => void;
}
function salary(status: PayrollStatus) {
  return { id: '42', kyChamCongId: '5', tienTe: 'VND', tinhTrang: status } as PayrollPeriod;
}
async function mount(period = '2026-11') {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/payroll', name: 'payroll-workspace', component: { render: () => null } }],
  });
  await router.push('/payroll?period=' + period);
  app = renderer.createApp({ render: () => h({ ...Page, render: () => null } as Component) });
  app.use(PrimeVue).use(router);
  app.provide(ssrContextKey, {});
  app.mount({});
  const state = (app._instance!.subTree.component as unknown as { setupState: State }).setupState;
  await vi.waitFor(() => expect(state.periodLoading).toBe(false));
  return state;
}
beforeEach(() => {
  vi.clearAllMocks();
  api.can = true;
  api.attendance.mockResolvedValue({ id: '5', tuNgay: '2026-11-01', denNgay: '2026-11-30' });
  vi.setSystemTime(new Date('2026-11-18T08:00:00Z'));
});
afterEach(() => {
  app?.unmount();
  vi.useRealTimers();
});

it('creates on an empty server lookup and updates the returned period on the next save', async () => {
  api.get.mockResolvedValue(null);
  api.save.mockResolvedValue(salary('TAO_MOI'));
  const state = await mount();
  await state.saveSettings('VND');
  expect(api.attendance).toHaveBeenCalledWith('2026-11', true);
  expect(api.save).toHaveBeenNthCalledWith(1, null, {
    nam: 2026,
    thang: 11,
    kyChamCongId: '5',
    tienTe: 'VND',
  });
  await state.saveSettings('USD');
  expect(api.save).toHaveBeenNthCalledWith(2, '42', {
    nam: 2026,
    thang: 11,
    kyChamCongId: '5',
    tienTe: 'USD',
  });
});

it.each([
  ['TAO_MOI', 'RUNNING'],
  ['RUNNING', 'LOCK'],
  ['LOCK', 'ACCEPT'],
  ['ACCEPT', 'COMPLETE'],
] as const)('only enables the next action for %s', async (current, next) => {
  api.get.mockResolvedValue(salary(current));
  api.change.mockResolvedValue(salary(next));
  const state = await mount();
  for (const status of ['RUNNING', 'LOCK', 'ACCEPT', 'COMPLETE'] as const) {
    if (status !== next) state.requestPayrollStatus(status);
  }
  expect(api.change).not.toHaveBeenCalled();
  state.requestPayrollStatus(next);
  await vi.waitFor(() => expect(state.payroll?.tinhTrang).toBe(next));
  expect(api.change).toHaveBeenCalledExactlyOnceWith('42', next);
});

it('blocks saving when the initial lookup fails', async () => {
  api.get.mockRejectedValue(new Error('Không tải được kỳ lương.'));
  const state = await mount();
  expect(state.periodError).toContain('Không tải được');
  await state.saveSettings('VND');
  expect(api.save).not.toHaveBeenCalled();
});

it('does not save payroll settings if automatic attendance creation fails', async () => {
  api.get.mockResolvedValue(null);
  api.attendance
    .mockResolvedValueOnce(null)
    .mockRejectedValueOnce(new Error('Không thể tạo kỳ chấm công.'));
  const state = await mount();
  await state.saveSettings('VND');
  expect(api.save).not.toHaveBeenCalled();
});

it.each(['2026-10', '2026-12'])(
  'blocks all mutation entry points for non-current period %s',
  async (period) => {
    api.get.mockResolvedValue(salary('TAO_MOI'));
    const state = await mount(period);
    await state.saveSettings('VND');
    state.requestPayrollStatus('RUNNING');
    expect(api.save).not.toHaveBeenCalled();
    expect(api.change).not.toHaveBeenCalled();
  },
);
