import { computed, reactive, ref } from 'vue';
import { contractService } from '@/services/modules/contract.service';
import { contractApiError } from '@/utils/contract-api';
import { validContractDate } from '@/utils/contract';
import { contractExpiryFilter } from '@/utils/contract-dashboard';
import type {
  ContractDto,
  ContractDashboardFilter,
  ContractEmployeeRow,
  ContractListInput,
  ContractStatistics,
} from '@/types/contract-api';
export type ContractMode = 'employees' | 'contracts';
export interface ContractHistoryState {
  items: ContractDto[];
  total: number;
  page: number;
  pageSize: number;
  loading: boolean;
  error: string;
  loaded: boolean;
  request: number;
}
export function useContractWorkspace(allowed: () => boolean, initialSearch = '') {
  const mode = ref<ContractMode>('employees');
  const expiringOnly = ref(false);
  const filters = reactive({
    keyword: initialSearch,
    maNhanVien: '',
    maLoaiHopDong: '',
    maBoPhan: '',
    maChucVu: '',
    trangThaiHopDong: '',
    tuNgay: '',
    denNgay: '',
    ngayBatDauTu: '',
    ngayBatDauDen: '',
    ngayKetThucTu: '',
    ngayKetThucDen: '',
  });
  const applied = ref({ ...filters });
  const department = computed(() => applied.value.maBoPhan || '');
  const selectedEmployee = ref<ContractEmployeeRow | null>(null);
  const employees = ref<ContractEmployeeRow[]>([]),
    contracts = ref<ContractDto[]>([]);
  const page = ref(1),
    pageSize = ref(10),
    total = ref(0),
    sortField = ref(''),
    sortDirection = ref('');
  const loading = ref(false),
    error = ref(''),
    filterError = ref('');
  const statistics = ref<ContractStatistics | null>(null),
    statisticsLoading = ref(false),
    statisticsError = ref('');
  const expanded = ref<Record<string, boolean>>({});
  const histories = reactive<Record<string, ContractHistoryState>>({});
  let sequence = 0,
    statsSequence = 0,
    historyEpoch = 0;
  function clearHistories() {
    ++historyEpoch;
    expanded.value = {};
    selectedEmployee.value = null;
    for (const key of Object.keys(histories)) delete histories[key];
  }
  async function load() {
    const request = ++sequence;
    if (!allowed()) {
      employees.value = [];
      contracts.value = [];
      total.value = 0;
      loading.value = false;
      return;
    }
    loading.value = true;
    error.value = '';
    const input: ContractListInput = { pageIndex: page.value, pageSize: pageSize.value };

    for (const key of Object.keys(applied.value) as (keyof typeof filters)[])
      if (String(applied.value[key] ?? '').trim()) input[key] = String(applied.value[key]).trim();
    if (expiringOnly.value) Object.assign(input, contractExpiryFilter());
    if (sortField.value) {
      input.sortField = sortField.value;
      input.sortDirection = sortDirection.value;
    }
    try {
      if (mode.value === 'employees') {
        const result = await contractService.getEmployees(input);
        if (request !== sequence) return;
        employees.value = result.items;
        total.value = result.totalRecords;
        page.value = result.pageIndex ?? page.value;
        pageSize.value = result.pageSize ?? pageSize.value;
      } else {
        const result = await contractService.getList(input);
        if (request !== sequence) return;
        contracts.value = result.items;
        total.value = result.totalRecords;
        page.value = result.pageIndex ?? page.value;
        pageSize.value = result.pageSize ?? pageSize.value;
      }
    } catch (e) {
      if (request === sequence) {
        employees.value = [];
        contracts.value = [];
        total.value = 0;
        error.value = contractApiError(e);
      }
    } finally {
      if (request === sequence) loading.value = false;
    }
  }
  async function loadStatistics() {
    const request = ++statsSequence;
    if (!allowed()) return;
    statisticsLoading.value = true;
    statisticsError.value = '';
    try {
      const result = await contractService.getStatistics();
      if (request === statsSequence) statistics.value = result;
    } catch (e) {
      if (request === statsSequence) {
        statistics.value = null;
        statisticsError.value = contractApiError(e);
      }
    } finally {
      if (request === statsSequence) statisticsLoading.value = false;
    }
  }
  function search() {
    filterError.value = '';
    for (const [from, to] of [
      ['tuNgay', 'denNgay'],
      ['ngayBatDauTu', 'ngayBatDauDen'],
      ['ngayKetThucTu', 'ngayKetThucDen'],
    ] as const) {
      if (
        (filters[from] && !validContractDate(filters[from])) ||
        (filters[to] && !validContractDate(filters[to])) ||
        (filters[from] && filters[to] && filters[from] > filters[to])
      ) {
        filterError.value = 'Khoảng ngày không hợp lệ. Ngày đến phải từ ngày bắt đầu trở đi.';
        return;
      }
    }
    applied.value = { ...filters };
    page.value = 1;
    clearHistories();
    return load();
  }
  function reset() {
    expiringOnly.value = false;
    for (const key of Object.keys(filters) as (keyof typeof filters)[]) filters[key] = '';
    return search();
  }
  function selectDepartment(code: string) {
    filters.maBoPhan = code.trim();
    applied.value = { ...applied.value, maBoPhan: filters.maBoPhan };
    page.value = 1;
    clearHistories();
    return load();
  }
  async function selectEmployee(row: ContractEmployeeRow) {
    if (!allowed() || mode.value !== 'employees' || loading.value) return;
    selectedEmployee.value = row;
    await expandHistory(row.maNhanVien);
  }
  const selectedHistory = computed(() =>
    selectedEmployee.value ? histories[selectedEmployee.value.maNhanVien] : undefined,
  );
  function showContracts(filter: ContractDashboardFilter = {}) {
    mode.value = 'contracts';
    for (const key of Object.keys(filters) as (keyof typeof filters)[]) filters[key] = '';
    filters.maLoaiHopDong = filter.maLoaiHopDong || '';
    filters.maBoPhan = filter.maBoPhan || '';
    filters.trangThaiHopDong = filter.trangThaiHopDong || '';
    expiringOnly.value = filter.chiSapHetHan === true;
    applied.value = { ...filters };
    page.value = 1;
    sortField.value = '';
    sortDirection.value = '';
    clearHistories();
    return load();
  }
  function clearExpiryFilter() {
    expiringOnly.value = false;
    page.value = 1;
    clearHistories();
    return load();
  }
  function switchMode(next: ContractMode) {
    if (mode.value === next) return;
    mode.value = next;
    page.value = 1;
    sortField.value = '';
    sortDirection.value = '';
    clearHistories();
    return load();
  }
  function changePage(event: { page: number; rows: number }) {
    page.value = event.rows === pageSize.value ? event.page + 1 : 1;
    pageSize.value = event.rows;
    clearHistories();
    return load();
  }
  function sort(event: { sortField?: string; sortOrder?: number }) {
    sortField.value = event.sortOrder ? event.sortField || '' : '';
    sortDirection.value = event.sortOrder ? (event.sortOrder === 1 ? 'ASC' : 'DESC') : '';
    page.value = 1;
    clearHistories();
    return load();
  }
  async function loadHistory(code: string, historyPage = 1, size = 10, force = false) {
    if (!allowed()) return;
    if (!histories[code]) {
      histories[code] = {
        items: [],
        total: 0,
        page: 1,
        pageSize: size,
        loading: false,
        error: '',
        loaded: false,
        request: 0,
      };
    }
    // Always mutate the reactive proxy, including the first request for an employee.
    const state = histories[code];
    if (
      !force &&
      (state.loading || (state.loaded && state.page === historyPage && state.pageSize === size))
    )
      return;
    const epoch = historyEpoch,
      request = ++state.request;
    state.loading = true;
    state.error = '';
    state.page = historyPage;
    state.pageSize = size;
    try {
      const result = await contractService.getEmployeeContracts(code, historyPage, size);
      if (epoch !== historyEpoch || request !== state.request) return;
      state.items = result.items;
      state.total = result.totalRecords;
      state.page = result.pageIndex;
      state.pageSize = result.pageSize;
      state.loaded = true;
    } catch (e) {
      if (epoch === historyEpoch && request === state.request) {
        state.items = [];
        state.error = contractApiError(e);
        state.loaded = false;
      }
    } finally {
      if (epoch === historyEpoch && request === state.request) state.loading = false;
    }
  }
  function expandHistory(code: string) {
    const state = histories[code];
    return loadHistory(code, state?.page || 1, state?.pageSize || 10);
  }
  function historyPage(code: string, event: { page: number; rows: number }) {
    const state = histories[code];
    return loadHistory(
      code,
      state && state.pageSize === event.rows ? event.page + 1 : 1,
      event.rows,
      true,
    );
  }
  async function refresh(options: { statistics?: boolean } = {}) {
    const code = selectedEmployee.value?.maNhanVien;
    const refreshRequest = sequence + 1;
    clearHistories();
    await Promise.all([load(), ...(options.statistics === false ? [] : [loadStatistics()])]);
    if (refreshRequest === sequence && code && mode.value === 'employees' && !error.value) {
      const row = employees.value.find((item) => item.maNhanVien === code);
      if (row) await selectEmployee(row);
    }
  }
  function dispose() {
    ++sequence;
    ++statsSequence;
    clearHistories();
  }
  return {
    mode,
    expiringOnly,
    showContracts,
    clearExpiryFilter,
    department,
    selectDepartment,
    selectedEmployee,
    selectedHistory,
    selectEmployee,
    filters,
    employees,
    contracts,
    page,
    pageSize,
    total,
    loading,
    error,
    filterError,
    statistics,
    statisticsLoading,
    statisticsError,
    expanded,
    histories,
    load,
    loadStatistics,
    search,
    reset,
    switchMode,
    changePage,
    sort,
    loadHistory,
    expandHistory,
    historyPage,
    refresh,
    dispose,
  };
}
