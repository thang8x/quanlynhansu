import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createRenderer, nextTick, ssrContextKey, type App } from 'vue';
import type { Assignment } from '@/types/schedule';

const api = vi.hoisted(() => ({
  assignments: vi.fn(),
  approve: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
}));
vi.mock('@/services/modules/schedule-assignment.service', () => ({
  getScheduleAssignments: api.assignments,
  approveScheduleAssignmentsForWeek: api.approve,
}));
vi.mock('@/composables/useToast', () => ({
  useToast: () => ({ success: api.success, error: api.error }),
}));
import ScheduleApprovalDialog from './ScheduleApprovalDialog.vue';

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
    if (element.parent) parentRemove(element);
  },
  parentNode: (element) => element.parent,
  nextSibling: (element) =>
    element.parent?.children[element.parent.children.indexOf(element) + 1] || null,
});
function parentRemove(element: TestNode) {
  if (element.parent) element.parent.children.splice(element.parent.children.indexOf(element), 1);
}

const departments = [
  {
    type: 'ROTATING' as const,
    label: 'Xoay ca',
    departments: [
      { code: 'BP01', name: 'Khoa A' },
      { code: 'BP02', name: 'Khoa B' },
    ],
  },
];
const employees = [
  { code: 'NV01', departmentCode: 'BP01' },
  { code: 'NV02', departmentCode: 'BP01' },
  { code: 'NV03', departmentCode: 'BP02' },
];
function assignment(employeeId: string, departmentCode: string, locked = false): Assignment {
  return {
    id: `${employeeId}-1`,
    employeeId,
    departmentCode,
    date: '2099-10-06',
    shiftId: 'S1',
    scheduleType: 'ROTATING',
    status: 'SCHEDULED',
    note: '',
    revision: 1,
    locked,
  };
}
interface State {
  cards: { department: { code: string; name: string }; assigned: number; total: number }[];
  selectedDepartment?: { code: string; name: string };
  confirmationMessage: string;
  isIncomplete: boolean;
  open: () => void;
  confirmApproval: () => Promise<void>;
}
let app: App | undefined;
async function flush() {
  for (let i = 0; i < 6; i++) await Promise.resolve();
  await nextTick();
}
async function mount(rows: Assignment[]) {
  app = renderer.createApp(
    { ...ScheduleApprovalDialog, render: () => null },
    {
      anchor: '2099-10-10',
      departments,
      employees,
      disabled: false,
    },
  );
  app.provide(ssrContextKey, {});
  app.mount(node('root'));
  api.assignments.mockResolvedValue({ assignments: rows, shifts: [] });
  await flush();
  return (app._instance as unknown as { setupState: State }).setupState;
}
beforeEach(() => {
  vi.clearAllMocks();
  api.approve.mockResolvedValue({ message: 'Đã duyệt.' });
});
afterEach(() => app?.unmount());

it('counts distinct employees, excludes locked departments, and confirms a complete week', async () => {
  const state = await mount([
    assignment('NV01', 'BP01'),
    assignment('NV02', 'BP01'),
    assignment('NV03', 'BP02', true),
  ]);
  state.open();
  await flush();

  expect(api.assignments).toHaveBeenCalledWith('2099-10-05', '2099-10-11');
  expect(state.cards).toEqual([
    { department: departments[0].departments[0], assigned: 2, total: 2 },
  ]);
  state.selectedDepartment = departments[0].departments[0];
  await nextTick();
  expect(state.confirmationMessage).toBe('Bạn có đồng ý duyệt bảng phân công ca này không');
  expect(state.isIncomplete).toBe(false);

  await state.confirmApproval();
  expect(api.approve).toHaveBeenCalledWith('2099-10-05', 'BP01');
});

it('shows a warning and still allows approval when the department is incomplete', async () => {
  const state = await mount([assignment('NV01', 'BP01')]);
  state.open();
  await flush();
  state.selectedDepartment = departments[0].departments[0];
  await nextTick();

  expect(state.cards[0]).toMatchObject({ assigned: 1, total: 2 });
  expect(state.confirmationMessage).toBe('Bộ phận phân công ca chưa đủ nhân viên');
  expect(state.isIncomplete).toBe(true);

  await state.confirmApproval();
  expect(api.approve).toHaveBeenCalledWith('2099-10-05', 'BP01');
});
