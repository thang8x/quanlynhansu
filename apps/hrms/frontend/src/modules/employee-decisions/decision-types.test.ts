import { createSSRApp, h, ref } from 'vue';
import { renderToString } from '@vue/server-renderer';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { EmployeeDecision } from '@/types/employee-decision';
const api = vi.hoisted(() => ({ decisionTypes: vi.fn() }));
vi.mock('@/services/modules/decision-directory.service', () => ({ decisionDirectoryService: api }));
import { useDecisionTypes } from './useDecisionTypes';
const options = [
  { code: '09001', name: 'Điều chuyển' },
  { code: '09002', name: 'Bổ nhiệm' },
];
const deferred = <T>() => {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((r) => {
    resolve = r;
  });
  return { resolve, promise };
};
async function setup(types: string[] = [], code?: string, editable = true) {
  const draft = ref({
    types,
    ...(code !== undefined ? { typeCode: code } : {}),
  } as EmployeeDecision);
  let state!: ReturnType<typeof useDecisionTypes>;
  await renderToString(
    createSSRApp({
      setup() {
        state = useDecisionTypes(draft, () => editable);
        return () => h('div');
      },
    }),
  );
  return { state, draft };
}
beforeEach(() => {
  vi.resetAllMocks();
  api.decisionTypes.mockResolvedValue(options);
});
describe('decision master 09 selection', () => {
  it('loads real options without preselecting a type or mutating the draft', async () => {
    const { state, draft } = await setup();
    await state.refresh();
    expect(state.options.value).toEqual(options);
    expect(state.selectedCode.value).toBe('');
    expect(draft.value.types).toEqual([]);
    expect(state.commitSelection()).toContain('Chọn một loại');
  });
  it('stores exactly one catalog label and code and replaces the previous selection', async () => {
    const { state, draft } = await setup();
    await state.refresh();
    state.selectedCode.value = '09001';
    expect(state.commitSelection()).toBe('');
    expect(draft.value).toMatchObject({ types: ['Điều chuyển'], typeCode: '09001' });
    state.selectedCode.value = '09002';
    expect(draft.value).toMatchObject({ types: ['Bổ nhiệm'], typeCode: '09002' });
    state.selectedCode.value = '08001';
    expect(draft.value.typeCode).toBe('09002');
  });
  it('reopens a coded draft and updates its saved name only when explicitly committed', async () => {
    const { state, draft } = await setup(['Tên cũ'], '09001');
    await state.refresh();
    expect(state.selectedCode.value).toBe('09001');
    expect(draft.value.types).toEqual(['Tên cũ']);
    expect(state.commitSelection()).toBe('');
    expect(draft.value.types).toEqual(['Điều chuyển']);
  });
  it('resolves a legacy label only when it matches one current master code', async () => {
    const { state, draft } = await setup(['Điều chuyển']);
    await state.refresh();
    expect(state.selectedCode.value).toBe('09001');
    expect(draft.value.typeCode).toBeUndefined();
    state.commitSelection();
    expect(draft.value.typeCode).toBe('09001');
  });
  it('does not guess a legacy code for duplicate names or silently truncate multiple types', async () => {
    api.decisionTypes.mockResolvedValue([...options, { code: '09003', name: 'Điều chuyển' }]);
    const first = await setup(['Điều chuyển']);
    await first.state.refresh();
    expect(first.state.selectedCode.value).toBe('');
    const second = await setup(['Điều chuyển', 'Bổ nhiệm']);
    await second.state.refresh();
    expect(second.state.selectedCode.value).toBe('');
    expect(second.draft.value.types).toHaveLength(2);
  });
  it('keeps a removed type in the draft but requires a valid replacement before saving', async () => {
    const { state, draft } = await setup(['Loại đã xóa'], '09999');
    await state.refresh();
    expect(state.selectedCode.value).toBe('');
    expect(state.commitSelection()).toBeTruthy();
    expect(draft.value).toMatchObject({ typeCode: '09999', types: ['Loại đã xóa'] });
  });
  it('distinguishes errors, loading and empty data and allows retry without fallback', async () => {
    const { state } = await setup();
    api.decisionTypes.mockRejectedValueOnce(new Error('Offline'));
    await state.refresh();
    expect(state.error.value).toBe('Offline');
    expect(state.available.value).toBe(false);
    expect(state.commitSelection()).toContain('tải lại');
    api.decisionTypes.mockResolvedValueOnce([]);
    await state.refresh();
    expect(state.error.value).toBe('');
    expect(state.available.value).toBe(false);
    await state.refresh();
    expect(state.available.value).toBe(true);
  });
  it('does not accept stale responses or results after leaving the screen', async () => {
    const { state } = await setup();
    const waiting = deferred<typeof options>();
    api.decisionTypes.mockReturnValueOnce(waiting.promise);
    const first = state.refresh();
    expect(state.commitSelection()).toContain('Đang tải');
    await state.refresh();
    waiting.resolve([]);
    await first;
    expect(state.options.value).toEqual(options);
    const last = deferred<typeof options>();
    api.decisionTypes.mockReturnValueOnce(last.promise);
    const request = state.refresh();
    state.dispose();
    last.resolve(options);
    await request;
    expect(state.options.value).toEqual([]);
  });
  it('preserves read-only decisions', async () => {
    const { state, draft } = await setup(['Tên cũ'], '09001', false);
    await state.refresh();
    state.selectedCode.value = '09002';
    expect(state.commitSelection()).toBeTruthy();
    expect(draft.value).toMatchObject({ types: ['Tên cũ'], typeCode: '09001' });
  });
});
