import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createRenderer, createSSRApp, h, nextTick, ssrContextKey, type App, type Component } from 'vue';
import { renderToString } from '@vue/server-renderer';
import { formatLocalDate } from '@/utils/date.utils';
import type { Assignment } from '@/types/schedule';

const mocks = vi.hoisted(() => ({
  permission: vi.fn(() => true), query: vi.fn(), departments: vi.fn(),
  leave: vi.fn(), update: vi.fn(), schedule: vi.fn(),
}));
vi.mock('@/composables/usePermission', () => ({ usePermission: () => ({ can: mocks.permission }) }));
vi.mock('@/services/graphql/apollo', () => ({ apolloClient: { query: mocks.query } }));
vi.mock('@/services/modules/schedule-shift.service', () => ({ getScheduleDepartments: mocks.departments }));
vi.mock('@/services/modules/schedule-assignment.service', () => ({ getScheduleAssignments: mocks.schedule }));
vi.mock('vue-router', () => ({ onBeforeRouteLeave: mocks.leave, onBeforeRouteUpdate: mocks.update }));
vi.mock('@/components/common/AppButton.vue', () => ({
  default: { props: ['label'], setup: (props: { label: string }) => () => h('button', props.label) },
}));
vi.mock('primevue/datatable', () => ({ default: { render: () => null } }));
vi.mock('./ImportSyncDialog.vue', () => ({ default: { render: () => null } }));
import Page from './AttendanceSyncPage.vue';

interface State {
  importVisible: boolean;
  importBusy: boolean;
  openImport: () => void;
  closeImport: () => void;
  calendarEmployees: { days: Record<number, { shift: string; status: string }[]> }[];
}
const renderer = createRenderer<object, object>({
  createElement: () => ({}), createText: () => ({}), createComment: () => ({}),
  setText: () => {}, setElementText: () => {}, patchProp: () => {}, insert: () => {},
  remove: () => {}, parentNode: () => null, nextSibling: () => null,
});
let app: App | undefined;
function mount(): State {
  const component = { ...Page, render: () => null } as Component;
  app = renderer.createApp({ render: () => h(component) });
  app.provide(ssrContextKey, {});
  app.mount({});
  return (app._instance!.subTree.component as unknown as { setupState: State }).setupState;
}
async function settle() {
  await Promise.resolve();
  await nextTick();
}
beforeEach(() => {
  vi.clearAllMocks();
  mocks.permission.mockReturnValue(true);
  mocks.query.mockResolvedValue({ data: { baoCaoTongHopLogChamCongThang: { isResults: true, data: [] } } });
  mocks.departments.mockResolvedValue([]);
  mocks.schedule.mockResolvedValue({ assignments: [] });
});
afterEach(() => { app?.unmount(); app = undefined; });

it('renders the restored sync action alongside the monthly report', async () => {
  const html = await renderToString(createSSRApp(Page));
  expect(html).toContain('Đồng bộ dữ liệu máy chấm công');
  expect(html).toContain('Báo cáo tổng hợp log chấm công');
  expect(mocks.permission).toHaveBeenCalledWith('attendance', 'create');
});

it('opens the DAT dialog and reloads the selected report after closing it', async () => {
  const state = mount();
  await settle();
  expect(state.importVisible).toBe(false);
  state.openImport();
  expect(state.importVisible).toBe(true);
  const reportRequests = mocks.query.mock.calls.length;
  state.closeImport();
  await settle();
  expect(state.importVisible).toBe(false);
  expect(mocks.query).toHaveBeenCalledTimes(reportRequests + 1);
  expect(mocks.query.mock.calls.at(-1)![0].variables).toMatchObject({ maBoPhan: null });
});

it('blocks closing the dialog and navigating while processing or saving', async () => {
  const state = mount();
  await settle();
  state.openImport();
  state.importBusy = true;
  expect(mocks.leave.mock.calls[0][0]()).toBe(false);
  expect(mocks.update.mock.calls[0][0]()).toBe(false);
  const reportRequests = mocks.query.mock.calls.length;
  state.closeImport();
  expect(state.importVisible).toBe(true);
  expect(mocks.query).toHaveBeenCalledTimes(reportRequests);
  state.importBusy = false;
  expect(mocks.leave.mock.calls[0][0]()).toBe(true);
  expect(mocks.update.mock.calls[0][0]()).toBe(true);
  state.closeImport();
  expect(state.importVisible).toBe(false);
});

it('hides and blocks syncing without attendance:create while keeping the report available', async () => {
  mocks.permission.mockReturnValue(false);
  const html = await renderToString(createSSRApp(Page));
  expect(html).not.toContain('Đồng bộ dữ liệu máy chấm công');
  expect(html).toContain('Báo cáo tổng hợp log chấm công');
  const state = mount();
  state.openImport();
  expect(state.importVisible).toBe(false);
});

it('renders assigned shifts once and keeps repeated log-only rows free of shift codes', async () => {
  const now = new Date();
  const makeAssignment = (id: string, day: number, shiftId: string, shiftSymbol: string): Assignment => ({
    id,
    date: formatLocalDate(new Date(now.getFullYear(), now.getMonth(), day)),
    employeeId: '000042',
    shiftId,
    shiftSymbol,
    scheduleType: 'ROTATING',
    status: 'SCHEDULED',
    startTime: '14:00',
    endTime: '22:00',
    note: '',
    revision: 1,
  });
  mocks.schedule.mockResolvedValueOnce({
    assignments: [
      makeAssignment('1', 9, '05A02', 'A2'),
      makeAssignment('2', 9, '05N00', 'N'),
      makeAssignment('3', 10, 'DO000', 'DO'),
      makeAssignment('4', 12, '05A02', 'A2'),
    ],
  });
  const punch = (day: number) => ({ ngayTrongThang: day, logDau: '14:00', logCuoi: '22:00' });
  mocks.query.mockResolvedValueOnce({
    data: {
      baoCaoTongHopLogChamCongThang: {
        isResults: true,
        data: [
          { maNhanVien: '000042', maCa: '05A02', cacNgay: [punch(9), punch(11)] },
          { maNhanVien: '000042', maCa: '05M06', cacNgay: [punch(9), punch(11), punch(12)] },
          { maNhanVien: '000042', maCa: 'DO000', cacNgay: [punch(9), punch(11)] },
        ],
      },
    },
  });
  const state = mount();
  await vi.waitFor(() => expect(state.calendarEmployees).toHaveLength(1));
  const { days } = state.calendarEmployees[0];
  expect(days[9]).toMatchObject([
    { shift: 'A2', status: 'complete', logIn: '14:00', logOut: '22:00' },
    { shift: 'N', status: 'missing' },
  ]);
  expect(days[10]).toMatchObject([{ shift: 'Nghỉ', status: 'off' }]);
  expect(days[11]).toMatchObject([{ shift: 'Log chấm công', status: 'unscheduled' }]);
  expect(days[12]).toMatchObject([{ shift: 'A2', status: 'missing' }]);
});
