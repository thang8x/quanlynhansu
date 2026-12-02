import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createRenderer, nextTick, ssrContextKey, type App } from 'vue';
import type { ManualCell } from '@/utils/schedule-manual';
import type { Shift } from '@/types/schedule';
import type { ManualAssignmentInput } from '@/services/modules/schedule-manual.service';
import { i18n } from '@/locales';
const api = vi.hoisted(() => ({
  employees: vi.fn(),
  assignments: vi.fn(),
  shifts: vi.fn(),
  save: vi.fn(),
  success: vi.fn(),
  can: vi.fn(),
  guard: vi.fn(),
}));
vi.mock('@/services/modules/employee.service', () => ({
  employeeService: { list: api.employees },
}));
vi.mock('@/services/modules/schedule-assignment.service', () => ({
  getScheduleAssignments: api.assignments,
}));
vi.mock('@/services/modules/schedule-shift.service', () => ({ getDepartmentShifts: api.shifts }));
vi.mock('@/services/modules/schedule-manual.service', () => ({ saveManualAssignments: api.save }));
vi.mock('@/composables/usePermission', () => ({ usePermission: () => ({ can: api.can }) }));
vi.mock('@/composables/useToast', () => ({ useToast: () => ({ success: api.success }) }));
vi.mock('vue-router', () => ({ onBeforeRouteLeave: api.guard }));
import ScheduleManualDialog from './ScheduleManualDialog.vue';
interface TestNode {
  type: string;
  children: TestNode[];
  parent: TestNode | null;
  text: string;
  props: Record<string, unknown>;
}
const node = (type: string): TestNode => ({
  type,
  children: [],
  parent: null,
  text: '',
  props: {},
});
const renderer = createRenderer<TestNode, TestNode>({
  createElement: node,
  createText: (text) => ({ ...node('text'), text }),
  createComment: (text) => ({ ...node('comment'), text }),
  setText: (element, text) => {
    element.text = text;
  },
  setElementText: (element, text) => {
    element.text = text;
    element.children = [];
  },
  patchProp: (element, key, _previous, value) => {
    element.props[key] = value;
  },
  insert: (element, parent, anchor = null) => {
    if (element.parent) element.parent.children.splice(element.parent.children.indexOf(element), 1);
    element.parent = parent;
    const index = anchor ? parent.children.indexOf(anchor) : -1;
    if (index < 0) parent.children.push(element);
    else parent.children.splice(index, 0, element);
  },
  remove: (element) => {
    if (element.parent) element.parent.children.splice(element.parent.children.indexOf(element), 1);
  },
  parentNode: (element) => element.parent,
  nextSibling: (element) =>
    element.parent?.children[element.parent.children.indexOf(element) + 1] || null,
});

const dayShift: Shift = {
  id: 'D001',
  code: 'D',
  name: 'Hành chính',
  scheduleType: 'ADMINISTRATIVE',
  active: true,
  startTime: '08:00',
  endTime: '17:00',
  crossDay: false,
  displayColor: '#2563eb',
};
const flexShift = { ...dayShift, id: 'AAXXX', code: 'F' };
const assignments = Array.from({ length: 7 }, (_, i) => ({
  id: String(i + 1),
  employeeId: 'NV01',
  date: `2099-11-${String(i + 2).padStart(2, '0')}`,
  shiftId: 'D001',
  startTime: '08:00',
  endTime: '17:00',
  departmentCode: '01',
  positionCode: 'CV01',
  apiStatus: '1',
  scheduleType: 'ADMINISTRATIVE',
  status: 'SCHEDULED',
  note: '',
  revision: 1,
}));
interface State {
  visible: boolean;
  loading: boolean;
  saving: boolean;
  locked: boolean;
  error: string;
  department: string;
  weekAnchor: string;
  cells: ManualCell[];
  shifts: Shift[];
  dirty: boolean;
  changes: ManualCell[];
  rows: { employee: { code: string }; cells: ManualCell[] }[];
  search: string;
  customStart: string;
  customEnd: string;
  flexible: { cell: ManualCell; shift: Shift } | null;
  confirmation: ManualAssignmentInput[] | null;
  discardAction: (() => void) | null;
  open: () => void;
  load: () => Promise<void>;
  selectShift: (cell: ManualCell, value: string, element: HTMLSelectElement) => void;
  applyFlexible: () => void;
  review: () => void;
  save: () => Promise<void>;
  close: () => void;
  changeDepartment: (value: string, element?: HTMLSelectElement) => void;
  changeWeek: (value: string, element?: HTMLInputElement) => void;
  restore: (cell: ManualCell) => void;
}
let app: App | undefined;
async function flush() {
  for (let i = 0; i < 8; i++) await Promise.resolve();
  await nextTick();
}
async function mount(extra: Record<string, unknown> = {}) {
  app = renderer.createApp(
    { ...ScheduleManualDialog, render: () => null },
    {
      departmentCode: '01',
      departments: [
        { code: '01', name: 'Khoa A' },
        { code: '02', name: 'Khoa B' },
      ],
      anchor: '2099-11-04',
      ...extra,
    },
  );
  app.use(i18n);
  app.provide(ssrContextKey, {});
  app.mount(node('root'));
  await flush();
  return (app._instance as unknown as { setupState: State }).setupState;
}
function choose(state: State, cell: ManualCell, id: string) {
  const element = { value: id } as HTMLSelectElement;
  state.selectShift(cell, id, element);
  return element;
}
beforeEach(() => {
  vi.clearAllMocks();
  api.can.mockReturnValue(true);
  api.employees.mockReset().mockResolvedValue([
    { maNhanVien: 'NV01', hoTen: 'Nguyễn An', maBoPhan: '01', maChucVu: 'CV01' },
    { maNhanVien: 'NV02', hoTen: 'Trần Bình', maBoPhan: '01', maChucVu: 'CV02' },
    { maNhanVien: 'NV03', hoTen: 'Lê Cường', maBoPhan: '02', maChucVu: 'CV03' },
  ]);
  api.assignments.mockReset().mockResolvedValue({ assignments, shifts: [dayShift] });
  api.shifts
    .mockReset()
    .mockResolvedValue([
      dayShift,
      flexShift,
      { ...dayShift, id: 'FLEX02', code: 'EVENINGXX' },
      {
        ...dayShift,
        id: 'DO000',
        code: 'DO000',
        workType: '0',
        startTime: '00:00',
        endTime: '00:00',
      },
      { ...dayShift, id: 'NP', workType: '0' },
    ]);
  api.save.mockReset().mockResolvedValue({ tongSo: 1, soThemMoi: 1, soCapNhat: 0 });
  i18n.global.locale.value = 'vi';
});
afterEach(() => app?.unmount());
it('blocks opening the manual assignment editor for an approved week', async () => {
  const state = await mount({ weekLocked: true });

  state.open();
  await flush();

  expect(state.locked).toBe(true);
  expect(state.visible).toBe(false);
  expect(api.employees).not.toHaveBeenCalled();
});
it('loads all department employees and all seven dates, including fully scheduled and empty rows', async () => {
  const state = await mount();
  state.open();
  await flush();
  expect(api.employees).toHaveBeenCalledExactlyOnceWith(null);
  expect(api.assignments).toHaveBeenCalledExactlyOnceWith('2099-11-02', '2099-11-08', '01');
  expect(api.shifts).toHaveBeenCalledExactlyOnceWith('01', 'ROTATING');
  expect(state.cells).toHaveLength(14);
  expect(state.cells.slice(0, 7).every((cell) => !!cell.original)).toBe(true);
  expect(state.cells.slice(7).every((cell) => !cell.original)).toBe(true);
  expect(state.shifts.map((shift) => shift.id)).toEqual(['D001', 'AAXXX', 'FLEX02', 'DO000']);
  state.search = 'NV02';
  expect(state.rows.map((row) => row.employee.code)).toEqual(['NV02']);
  expect(state.cells).toHaveLength(14);
});
it('opens the custom-time dialog for a shift code ending in XX', async () => {
  const state = await mount();
  state.open();
  await flush();
  const cell = state.cells[0];
  const element = choose(state, cell, 'FLEX02');

  expect(element.value).toBe('D001');
  expect(state.flexible?.shift.id).toBe('FLEX02');
  expect(cell.shiftId).toBe('D001');
});
it('auto-selects DO000 at six work days and blocks a seventh working day', async () => {
  const state = await mount();
  api.assignments.mockResolvedValueOnce({ assignments: [], shifts: [] });
  state.open();
  await flush();

  const row = state.cells.filter((cell) => cell.employee.code === 'NV01');
  for (const cell of row.slice(0, 6)) choose(state, cell, 'D001');

  expect(row[6]).toMatchObject({ shiftId: 'DO000', startTime: '00:00', endTime: '00:00' });
  choose(state, row[6], 'D001');
  expect(row[6].shiftId).toBe('DO000');
  expect(state.error).toContain('6');
});
it('opens the custom-time dialog before changing the cell, calculates eight hours and saves only after confirmation', async () => {
  const state = await mount();
  api.assignments.mockResolvedValueOnce({
    assignments: [assignments[0]],
    shifts: [dayShift],
  });
  state.open();
  await flush();
  const original = state.cells[0];
  const element = choose(state, original, 'AAXXX');
  expect(element.value).toBe('D001');
  expect(original.dirty).toBe(false);
  expect(state.flexible?.shift.id).toBe('AAXXX');
  state.customStart = '21:45';
  expect(state.customEnd).toBe('05:45');
  state.applyFlexible();
  state.review();
  expect(api.save).not.toHaveBeenCalled();
  expect(state.confirmation?.[0]).toMatchObject({
    id: '1',
    thoiGianBatDau: '2099-11-02T21:45:00Z',
    thoiGianKetThuc: '2099-11-03T05:45:00Z',
  });
  await state.save();
  expect(api.save).toHaveBeenCalledTimes(1);
  expect(api.assignments).toHaveBeenCalledTimes(2);
  expect(state.dirty).toBe(false);
});
it('preserves edits on API failure and translates manual errors', async () => {
  const state = await mount();
  state.open();
  await flush();
  choose(state, state.cells[7], 'D001');
  state.review();
  api.save.mockRejectedValueOnce(new Error('XEPCA_MANUAL_TIME_OVERLAP'));
  await state.save();
  expect(state.dirty).toBe(true);
  expect(state.confirmation).toBeNull();
  expect(state.error).toContain('trùng thời gian');
  expect(state.error).not.toContain('XEPCA_');
  state.review();
  expect(state.confirmation?.[0]).toMatchObject({
    id: null,
    maNhanVien: 'NV02',
    maBoPhan: '01',
    maChucVu: 'CV02',
  });
});
it('does not resubmit a successful batch when reloading the calendar fails', async () => {
  const state = await mount();
  state.open();
  await flush();
  choose(state, state.cells[7], 'D001');
  state.review();
  api.assignments.mockRejectedValueOnce(new Error('Tải lại thất bại'));
  await state.save();
  expect(state.dirty).toBe(false);
  expect(state.confirmation).toBeNull();
  expect(state.cells).toEqual([]);
  expect(state.error).toBe('Tải lại thất bại');
  await state.save();
  expect(api.save).toHaveBeenCalledTimes(1);
});
it('requires discarding edits before changing department and supports undoing individual cells', async () => {
  const state = await mount();
  state.open();
  await flush();
  choose(state, state.cells[7], 'D001');
  state.changeDepartment('02');
  expect(state.department).toBe('01');
  expect(state.discardAction).toBeTypeOf('function');
  expect(api.assignments).toHaveBeenCalledTimes(1);
  state.discardAction = null;
  state.restore(state.cells[7]);
  expect(state.dirty).toBe(false);
  state.changeDepartment('02');
  await flush();
  expect(state.department).toBe('02');
  expect(state.rows.map((row) => row.employee.code)).toEqual(['NV03']);
});
it('ignores obsolete load responses and forbids saving before review or without permission', async () => {
  const state = await mount();
  state.open();
  await flush();
  let resolveOld!: (value: unknown) => void;
  api.assignments.mockImplementationOnce(
    () =>
      new Promise((resolve) => {
        resolveOld = resolve;
      }),
  );
  const previous = state.load();
  state.department = '02';
  await state.load();
  resolveOld({ assignments, shifts: [dayShift] });
  await previous;
  expect(state.rows.map((row) => row.employee.code)).toEqual(['NV03']);
  await state.save();
  expect(api.save).not.toHaveBeenCalled();
  api.can.mockReturnValue(false);
  state.open();
  await state.save();
  expect(api.save).not.toHaveBeenCalled();
});
it('locks against duplicate saves until the request completes', async () => {
  const state = await mount();
  state.open();
  await flush();
  choose(state, state.cells[7], 'D001');
  state.review();
  let finish!: (value: unknown) => void;
  api.save.mockImplementationOnce(
    () =>
      new Promise((resolve) => {
        finish = resolve;
      }),
  );
  const pending = state.save();
  await state.save();
  expect(state.saving).toBe(true);
  expect(api.save).toHaveBeenCalledTimes(1);
  finish({ tongSo: 1, soThemMoi: 1, soCapNhat: 0 });
  await pending;
  expect(state.saving).toBe(false);
});

it('restores the department/date controls when a dirty navigation is cancelled', async () => {
  const state = await mount();
  state.open();
  await flush();
  choose(state, state.cells[7], 'D001');
  const departmentControl = { value: '02' } as HTMLSelectElement;
  state.changeDepartment('02', departmentControl);
  expect(departmentControl.value).toBe('01');
  state.discardAction = null;
  expect(state.department).toBe('01');
  const dateControl = { value: '2099-11-12' } as HTMLInputElement;
  state.changeWeek('2099-11-12', dateControl);
  expect(dateControl.value).toBe('2099-11-04');
  state.discardAction = null;
  expect(state.weekAnchor).toBe('2099-11-04');
  expect(state.dirty).toBe(true);
});
it('can close during loading and ignores the response received after closing', async () => {
  let finish!: (value: unknown) => void;
  api.assignments.mockImplementationOnce(
    () =>
      new Promise((resolve) => {
        finish = resolve;
      }),
  );
  const busy = vi.fn();
  const state = await mount({ onBusy: busy });
  state.open();
  expect(state.loading).toBe(true);
  state.close();
  expect(state.visible).toBe(false);
  expect(state.loading).toBe(false);
  expect(busy).toHaveBeenLastCalledWith(false);
  finish({ assignments, shifts: [dayShift] });
  await flush();
  expect(state.cells).toEqual([]);
});
