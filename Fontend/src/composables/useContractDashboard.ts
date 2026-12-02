import { computed, reactive, ref } from 'vue';
import { contractService } from '@/services/modules/contract.service';
import { contractApiError } from '@/utils/contract-api';
import { buildContractDashboard } from '@/utils/contract-dashboard';
import type { ContractDashboardStatistics, ContractDto } from '@/types/contract-api';
export type ContractQueueKind = 'expiring' | 'pending';
export function useContractDashboard() {
  const statistics = ref<ContractDashboardStatistics | null>(null);
  const statisticsLoading = ref(false),
    statisticsError = ref('');
  const queues = reactive<
    Record<
      ContractQueueKind,
      {
        items: ContractDto[];
        total: number;
        page: number;
        pageSize: number;
        loading: boolean;
        error: string;
      }
    >
  >({
    expiring: { items: [], total: 0, page: 1, pageSize: 5, loading: false, error: '' },
    pending: { items: [], total: 0, page: 1, pageSize: 5, loading: false, error: '' },
  });
  let snapshot: ReturnType<typeof buildContractDashboard> | null = null;
  let sequence = 0;
  const loading = computed(() => statisticsLoading.value);
  function paginate(
    kind: ContractQueueKind,
    page = queues[kind].page,
    pageSize = queues[kind].pageSize,
  ) {
    const state = queues[kind],
      rows = snapshot?.[kind] || [];
    state.pageSize = pageSize;
    state.total = rows.length;
    state.page = Math.max(1, Math.min(page, Math.ceil(rows.length / pageSize) || 1));
    state.items = rows.slice((state.page - 1) * pageSize, state.page * pageSize);
  }
  // Temporary adapter: read every server page, then publish one complete local snapshot.
  // A failed/inconsistent page must never produce plausible but incomplete statistics.
  async function refresh() {
    const request = ++sequence;
    statisticsLoading.value = true;
    statisticsError.value = '';
    for (const state of Object.values(queues)) {
      state.loading = true;
      state.error = '';
    }
    try {
      const rows = new Map<string, ContractDto>();
      let pageIndex = 1,
        total: number | undefined;
      do {
        const result = await contractService.getList({
          pageIndex,
          pageSize: 100,
          sortField: 'ngayKyHopDong',
          sortDirection: 'ASC',
        });
        if (request !== sequence) return;
        if (
          !Number.isInteger(result.totalRecords) ||
          result.totalRecords < 0 ||
          result.pageIndex !== pageIndex ||
          (total !== undefined && total !== result.totalRecords)
        )
          throw new Error(
            'Dữ liệu hợp đồng đã thay đổi hoặc phân trang không hợp lệ. Vui lòng tải lại Dashboard.',
          );
        total = result.totalRecords;
        const previousSize = rows.size;
        for (const row of result.items) {
          if (!String(row.id ?? '').trim())
            throw new Error('Hợp đồng thiếu mã định danh. Vui lòng tải lại Dashboard.');
          rows.set(String(row.id), row);
        }
        if (rows.size > total || (rows.size < total && rows.size === previousSize))
          throw new Error('Chưa tải đủ danh sách hợp đồng. Vui lòng tải lại Dashboard.');
        pageIndex++;
      } while (rows.size < total);
      snapshot = buildContractDashboard([...rows.values()]);
      statistics.value = snapshot.statistics;
      paginate('expiring');
      paginate('pending');
    } catch (error) {
      if (request !== sequence) return;
      snapshot = null;
      statistics.value = null;
      statisticsError.value = contractApiError(error);
      for (const state of Object.values(queues)) {
        state.items = [];
        state.total = 0;
        state.error = statisticsError.value;
      }
    } finally {
      if (request === sequence) {
        statisticsLoading.value = false;
        for (const state of Object.values(queues)) state.loading = false;
      }
    }
  }
  async function loadQueue(
    kind: ContractQueueKind,
    page = queues[kind].page,
    pageSize = queues[kind].pageSize,
  ) {
    if (!snapshot) return refresh();
    paginate(kind, page, pageSize);
  }
  function changePage(kind: ContractQueueKind, event: { page: number; rows: number }) {
    paginate(kind, event.rows === queues[kind].pageSize ? event.page + 1 : 1, event.rows);
  }
  function dispose() {
    ++sequence;
  }
  return {
    statistics,
    statisticsLoading,
    statisticsError,
    loading,
    queues,
    loadStatistics: refresh,
    loadQueue,
    changePage,
    refresh,
    dispose,
  };
}
