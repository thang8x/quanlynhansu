import { nextTick, watchEffect } from 'vue';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ContractDto } from '@/types/contract-api';
const api = vi.hoisted(() => ({ getDashboardStatistics: vi.fn(), getList: vi.fn() }));
vi.mock('@/services/modules/contract.service', () => ({ contractService: api }));
import { useContractDashboard } from './useContractDashboard';
const row = (id: string, status = 'PENDING') =>
  ({
    id,
    maNhanVien: id,
    trangThaiHopDong: status,
    ngayBatDau: '2026-01-01',
    ngayKyHopDong: '2026-01-01',
    maLoaiHopDong: 'L1',
  }) as ContractDto;
const page = (items: ContractDto[] = [], total = items.length, pageIndex = 1, pageSize = 100) => ({
  items,
  totalRecords: total,
  pageIndex,
  pageSize,
  totalPages: Math.ceil(total / pageSize),
});
const deferred = <T>() => {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((accept) => {
    resolve = accept;
  });
  return { promise, resolve };
};
beforeEach(() => {
  vi.resetAllMocks();
  api.getList.mockResolvedValue(page());
});
describe('Dashboard from the existing contract list API', () => {
  it('reads every page without filters or aggregate APIs, respecting a smaller server page size', async () => {
    api.getList
      .mockResolvedValueOnce(page([row('1'), row('2')], 3, 1, 2))
      .mockResolvedValueOnce(page([row('3')], 3, 2, 2));
    const state = useContractDashboard();
    await state.refresh();
    expect(api.getDashboardStatistics).not.toHaveBeenCalled();
    expect(api.getList.mock.calls.map((call) => call[0])).toEqual(
      [1, 2].map((pageIndex) => ({
        pageIndex,
        pageSize: 100,
        sortField: 'ngayKyHopDong',
        sortDirection: 'ASC',
      })),
    );
    expect(state.statistics.value?.tongHopDong).toBe(3);
    expect(state.queues.pending.total).toBe(3);
  });
  it('paginates both local queues without additional API calls and resets changed page sizes', async () => {
    api.getList.mockResolvedValue(page(Array.from({ length: 14 }, (_, i) => row(String(i)))));
    const state = useContractDashboard();
    await state.refresh();
    state.changePage('pending', { page: 2, rows: 5 });
    expect(state.queues.pending.page).toBe(3);
    expect(state.queues.pending.items).toHaveLength(4);
    expect(state.queues.expiring.page).toBe(1);
    state.changePage('pending', { page: 2, rows: 10 });
    expect(state.queues.pending.page).toBe(1);
    expect(state.queues.pending.items).toHaveLength(10);
    expect(api.getList).toHaveBeenCalledOnce();
  });
  it('never displays partial totals if a later page fails and retries the full snapshot', async () => {
    api.getList
      .mockResolvedValueOnce(page([row('1')], 2, 1, 1))
      .mockRejectedValueOnce(new Error('Offline'));
    const state = useContractDashboard();
    await state.refresh();
    expect(state.statistics.value).toBeNull();
    expect(state.statisticsError.value).toBeTruthy();
    expect(state.queues.pending.error).toBeTruthy();
    expect(state.queues.pending.items).toEqual([]);
    api.getList.mockResolvedValue(page([row('1')]));
    await state.loadQueue('pending');
    expect(state.statisticsError.value).toBe('');
    expect(state.statistics.value?.tongHopDong).toBe(1);
  });
  it.each(['empty', 'repeat', 'changed-total', 'wrong-page'])(
    'rejects incomplete or inconsistent pagination: %s',
    async (kind) => {
      api.getList
        .mockResolvedValueOnce(page([row('1')], 2, 1, 1))
        .mockResolvedValueOnce(
          kind === 'empty'
            ? page([], 2, 2, 1)
            : kind === 'repeat'
              ? page([row('1')], 2, 2, 1)
              : kind === 'changed-total'
                ? page([row('2')], 3, 2, 1)
                : page([row('2')], 2, 1, 1),
        );
      const state = useContractDashboard();
      await state.refresh();
      expect(state.statistics.value).toBeNull();
      expect(state.statisticsError.value).toBeTruthy();
      expect(api.getList).toHaveBeenCalledTimes(2);
    },
  );
  it('ignores stale snapshots and stops requesting their remaining pages', async () => {
    const earlier = deferred<ReturnType<typeof page>>();
    api.getList.mockReturnValueOnce(earlier.promise).mockResolvedValueOnce(page([row('new')]));
    const state = useContractDashboard(),
      first = state.refresh();
    await state.refresh();
    earlier.resolve(page([row('old')], 20));
    await first;
    expect(state.queues.pending.items[0].id).toBe('new');
    expect(api.getList).toHaveBeenCalledTimes(2);
  });
  it('updates loading and rows reactively', async () => {
    const waiting = deferred<ReturnType<typeof page>>();
    api.getList.mockReturnValue(waiting.promise);
    const state = useContractDashboard();
    let loading = false,
      count = 0;
    const stop = watchEffect(() => {
      loading = state.queues.pending.loading;
      count = state.queues.pending.items.length;
    });
    const request = state.refresh();
    await nextTick();
    expect(loading).toBe(true);
    waiting.resolve(page([row('1')]));
    await request;
    await nextTick();
    expect(loading).toBe(false);
    expect(count).toBe(1);
    stop();
  });
  it('shows real zero totals for an empty successful response', async () => {
    const state = useContractDashboard();
    await state.refresh();
    expect(state.statistics.value?.tongHopDong).toBe(0);
    expect(state.statisticsError.value).toBe('');
  });
  it('clamps queue page after data shrinks on refresh', async () => {
    api.getList
      .mockResolvedValueOnce(page(Array.from({ length: 12 }, (_, i) => row(String(i)))))
      .mockResolvedValueOnce(page([row('1')]));
    const state = useContractDashboard();
    await state.refresh();
    state.changePage('pending', { page: 2, rows: 5 });
    await state.refresh();
    expect(state.queues.pending.page).toBe(1);
    expect(state.queues.pending.items).toHaveLength(1);
  });
  it('does not publish or request further pages after leaving Dashboard', async () => {
    const waiting = deferred<ReturnType<typeof page>>();
    api.getList.mockReturnValue(waiting.promise);
    const state = useContractDashboard(),
      request = state.refresh();
    state.dispose();
    waiting.resolve(page([row('1')], 20));
    await request;
    expect(state.statistics.value).toBeNull();
    expect(state.queues.pending.items).toEqual([]);
    expect(api.getList).toHaveBeenCalledOnce();
  });
});
