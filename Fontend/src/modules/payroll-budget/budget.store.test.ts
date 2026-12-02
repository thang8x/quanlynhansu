import { afterEach, beforeEach, expect, it, vi } from 'vitest';
vi.mock('@/services/modules/record.service', () => ({ recordService: {} }));
beforeEach(() => {
  vi.resetModules();
  vi.setSystemTime(new Date('2026-11-27T10:00:00+07:00'));
  const items = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => items.set(key, value),
  });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
it('reuses one original document per month and calculates a draft without attendance', async () => {
  const store = (await import('./budget.store')).useBudgetPrototype();
  const first = store.save('2026-11', 'complete', false),
    second = store.save('2026-11', 'complete', true);
  expect(first.id).toBe(second.id);
  expect(store.documents.value.filter((doc) => doc.period === '2026-11')).toHaveLength(1);
  expect(second.versions).toHaveLength(1);
  expect(second.versions[0].calculated).toBe(true);
});
it('preserves an approved snapshot when creating and calculating an adjustment', async () => {
  const store = (await import('./budget.store')).useBudgetPrototype();
  const doc = store.save('2026-11', 'complete', true);
  store.transition(doc.id, 1, 'submit', 'HR');
  store.transition(doc.id, 1, 'review', 'ACCOUNTING');
  store.transition(doc.id, 1, 'approve', 'OWNER');
  const approved = JSON.parse(JSON.stringify(store.selected(doc.id, 1).version));
  expect(() => store.save('2026-11', 'issues', true)).toThrow();
  store.adjust(doc.id);
  store.save('2026-11', 'issues', true);
  expect(store.selected(doc.id, 1).version).toEqual(approved);
  expect(store.selected(doc.id).version.number).toBe(2);
  expect(() => store.transition(doc.id, 2, 'submit', 'HR')).toThrow();
});
it('blocks past or future writes, repeated approvals, and rejection without a reason', async () => {
  const store = (await import('./budget.store')).useBudgetPrototype();
  expect(() => store.save('2026-10', 'complete', true)).toThrow();
  expect(() => store.save('2026-12', 'complete', true)).toThrow();
  expect(() => store.adjust('DTL-202610')).toThrow();
  const doc = store.save('2026-11', 'complete', true);
  store.transition(doc.id, 1, 'submit', 'HR');
  expect(() => store.transition(doc.id, 1, 'reject', 'ACCOUNTING')).toThrow();
  store.transition(doc.id, 1, 'return', 'ACCOUNTING', 'Cần rà soát');
  store.save('2026-11', 'complete', true);
  store.transition(doc.id, 1, 'submit', 'HR');
  store.transition(doc.id, 1, 'review', 'ACCOUNTING');
  store.transition(doc.id, 1, 'approve', 'OWNER');
  expect(() => store.transition(doc.id, 1, 'approve', 'OWNER')).toThrow();
});
it('does not change in-memory state if browser persistence fails', async () => {
  const store = (await import('./budget.store')).useBudgetPrototype();
  const before = JSON.stringify(store.documents.value);
  vi.stubGlobal('localStorage', {
    setItem: () => {
      throw new Error('Full');
    },
  });
  expect(() => store.save('2026-11', 'issues', true)).toThrow();
  expect(JSON.stringify(store.documents.value)).toBe(before);
});
