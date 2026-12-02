import { createSSRApp, h, nextTick, ref } from 'vue';
import { renderToString } from '@vue/server-renderer';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { DecisionEmployee, EmployeeDecision } from '@/types/employee-decision';
const api = vi.hoisted(() => ({ departments: vi.fn(), positions: vi.fn(), employees: vi.fn() }));
vi.mock('@/services/modules/decision-directory.service', () => ({ decisionDirectoryService: api }));
import { useDecisionDirectory } from './useDecisionDirectory';
const deferred = <T>() => {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((r) => {
    resolve = r;
  });
  return { resolve, promise };
};
async function setup() {
  const draft = ref({
    scope: 'departments',
    departments: ['Nhân sự'],
    positions: ['Cũ'],
    changes: [],
  } as unknown as EmployeeDecision);
  const target = ref('Nhân sự');
  let state!: ReturnType<typeof useDecisionDirectory>;
  await renderToString(
    createSSRApp({
      setup() {
        state = useDecisionDirectory(draft, () => target.value);
        return () => h('div');
      },
    }),
  );
  return { state, draft, target };
}
beforeEach(() => {
  vi.resetAllMocks();
  api.departments.mockResolvedValue([
    { code: '01', name: 'Nhân sự' },
    { code: '02', name: 'Kế toán' },
  ]);
  api.positions.mockImplementation(async (code) => [
    { code: code + '-P', name: code === '01' ? 'Chuyên viên' : 'Kế toán viên' },
  ]);
  api.employees.mockImplementation(
    async (code) => [{ id: code + '-NV', name: 'An' }] as DecisionEmployee[],
  );
});
describe('decision wizard live directory', () => {
  it('loads departments then uses their codes to request matching positions and employees', async () => {
    const { state, draft } = await setup();
    await state.refresh();
    expect(state.departmentNames.value).toEqual(['Nhân sự', 'Kế toán']);
    expect(api.employees).toHaveBeenCalledWith('01');
    expect(api.positions).toHaveBeenCalledWith('01');
    expect(state.positionNames.value).toEqual(['Chuyên viên']);
    expect(draft.value.positions).toEqual([]);
    expect(state.employees.value[0].id).toBe('01-NV');
  });
  it('combines multiple selected departments and deduplicates employees and positions', async () => {
    const { state, draft } = await setup();
    draft.value.departments.push('Kế toán');
    api.employees.mockResolvedValue([{ id: 'same', name: 'An' }]);
    await state.refresh();
    expect(api.employees).toHaveBeenCalledWith('01');
    expect(api.employees).toHaveBeenCalledWith('02');
    expect(state.employees.value).toHaveLength(1);
    expect(state.positionNames.value).toEqual(['Chuyên viên', 'Kế toán viên']);
  });
  it('does not load every employee when department scope has no selection', async () => {
    const { state, draft } = await setup();
    draft.value.departments = [];
    await state.refresh();
    expect(api.employees).not.toHaveBeenCalled();
    expect(state.employees.value).toEqual([]);
    expect(state.loading.value).toBe(false);
  });
  it('uses the existing unfiltered API for company-wide scope', async () => {
    const { state, draft } = await setup();
    draft.value.scope = 'hotel';
    await state.refresh();
    expect(api.employees).toHaveBeenCalledWith(null);
    expect(api.positions).toHaveBeenCalledWith(null);
  });
  it('rejects stale results after a department switch and preserves selected employee adjustments', async () => {
    const { state, draft } = await setup();
    await state.refresh();
    const old = deferred<DecisionEmployee[]>();
    api.employees.mockReturnValueOnce(old.promise);
    const loading = state.loadScope();
    draft.value.changes = [{ employeeId: 'selected' }] as EmployeeDecision['changes'];
    draft.value.departments = ['Kế toán'];
    await nextTick();
    await state.loadScope();
    old.resolve([{ id: 'old' }] as DecisionEmployee[]);
    await loading;
    expect(state.employees.value[0].id).toBe('02-NV');
    expect(draft.value.changes[0].employeeId).toBe('selected');
  });
  it('loads destination positions separately for the selected destination department', async () => {
    const { state, target } = await setup();
    await state.refresh();
    target.value = 'Kế toán';
    await nextTick();
    await state.loadTarget();
    expect(state.targetPositionNames.value).toEqual(['Kế toán viên']);
    expect(state.positionNames.value).toEqual(['Chuyên viên']);
  });
  it('clears stale rows on errors and allows retry', async () => {
    const { state } = await setup();
    await state.refresh();
    api.employees.mockRejectedValueOnce(new Error('Offline'));
    await state.loadScope();
    expect(state.error.value).toBe('Offline');
    expect(state.employees.value).toEqual([]);
    await state.loadScope();
    expect(state.error.value).toBe('');
    expect(state.employees.value).toHaveLength(1);
  });
  it('shows department failures and ignores results after disposal', async () => {
    const { state } = await setup();
    api.departments.mockRejectedValueOnce(new Error('Offline'));
    await state.refresh();
    expect(state.error.value).toBe('Offline');
    expect(state.loading.value).toBe(false);
    const waiting = deferred<[]>();
    api.departments.mockReturnValueOnce(waiting.promise);
    const request = state.refresh();
    state.dispose();
    waiting.resolve([]);
    await request;
    expect(api.employees).not.toHaveBeenCalled();
  });
});
