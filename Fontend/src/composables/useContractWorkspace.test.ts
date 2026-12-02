import { nextTick, watchEffect } from 'vue';
import { beforeEach, describe, expect, it, vi } from 'vitest';
const api = vi.hoisted(() => ({
  getEmployees: vi.fn(),
  getList: vi.fn(),
  getStatistics: vi.fn(),
  getEmployeeContracts: vi.fn(),
}));
vi.mock('@/services/modules/contract.service', () => ({ contractService: api }));
import type { ContractEmployeeRow } from '@/types/contract-api';
import { useContractWorkspace } from './useContractWorkspace';
const result = (items: unknown[] = [], total = 21, pageIndex = 1, pageSize = 10) => ({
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
  vi.clearAllMocks();
  api.getEmployees.mockResolvedValue(result());
  api.getList.mockResolvedValue(result());
  api.getEmployeeContracts.mockResolvedValue(result([], 4));
  api.getStatistics.mockResolvedValue({
    tongNhanVien: 12,
    tongHopDong: 30,
    dangHieuLuc: 8,
    sapHetHan: 2,
    ngayThongKe: '2026-11-28',
  });
});
describe('employee-centric contract workspace', () => {
  it('defaults to a paged employee query without loading contracts or histories', async () => {
    const state = useContractWorkspace(() => true);
    await state.refresh();
    expect(state.mode.value).toBe('employees');
    expect(api.getEmployees).toHaveBeenCalledWith({ pageIndex: 1, pageSize: 10 });
    expect(state.total.value).toBe(21);
    expect(api.getList).not.toHaveBeenCalled();
    expect(api.getEmployeeContracts).not.toHaveBeenCalled();
    expect(state.statistics.value?.tongNhanVien).toBe(12);
  });
  it('changes mode and resets employee pagination and sort', async () => {
    const state = useContractWorkspace(() => true);
    await state.changePage({ page: 2, rows: 10 });
    await state.sort({ sortField: 'soLuongHopDong', sortOrder: -1 });
    await state.switchMode('contracts');
    expect(api.getList).toHaveBeenLastCalledWith({ pageIndex: 1, pageSize: 10 });
    expect(state.mode.value).toBe('contracts');
  });
  it('sends all filters to the server without filtering a downloaded array', async () => {
    const state = useContractWorkspace(() => true);
    Object.assign(state.filters, {
      keyword: ' An ',
      maNhanVien: '000001',
      maLoaiHopDong: '07001',
      trangThaiHopDong: 'ACTIVE',
      tuNgay: '2026-01-01',
      denNgay: '2026-12-31',
      ngayBatDauTu: '2026-02-01',
      ngayBatDauDen: '2026-10-31',
      ngayKetThucTu: '2026-11-01',
      ngayKetThucDen: '2026-12-31',
    });
    await state.search();
    expect(api.getEmployees).toHaveBeenLastCalledWith(
      expect.objectContaining({
        keyword: 'An',
        maNhanVien: '000001',
        maLoaiHopDong: '07001',
        trangThaiHopDong: 'ACTIVE',
        ngayBatDauTu: '2026-02-01',
        ngayKetThucDen: '2026-12-31',
        pageIndex: 1,
      }),
    );
  });
  it.each([
    ['tuNgay', 'denNgay'],
    ['ngayBatDauTu', 'ngayBatDauDen'],
    ['ngayKetThucTu', 'ngayKetThucDen'],
  ] as const)('rejects inverted %s/%s ranges before querying', async (from, to) => {
    const state = useContractWorkspace(() => true);
    state.filters[from] = '2026-02-02';
    state.filters[to] = '2026-02-01';
    await state.search();
    expect(state.filterError.value).toBeTruthy();
    expect(api.getEmployees).not.toHaveBeenCalled();
  });
  it('accepts a cleared nullable dropdown and rejects invalid calendar dates', async () => {
    const state = useContractWorkspace(() => true);
    Object.assign(state.filters, { maLoaiHopDong: null });
    await state.search();
    expect(api.getEmployees.mock.calls[0][0]).not.toHaveProperty('maLoaiHopDong');
    state.filters.tuNgay = '2026-02-30';
    await state.search();
    expect(api.getEmployees).toHaveBeenCalledTimes(1);
  });
  it('uses backend pagination and resets to page one after page size change', async () => {
    const state = useContractWorkspace(() => true);
    await state.changePage({ page: 2, rows: 10 });
    expect(api.getEmployees).toHaveBeenLastCalledWith({ pageIndex: 3, pageSize: 10 });
    await state.changePage({ page: 2, rows: 50 });
    expect(api.getEmployees).toHaveBeenLastCalledWith({ pageIndex: 1, pageSize: 50 });
  });
  it('sends allowlisted column sort to backend', async () => {
    const state = useContractWorkspace(() => true);
    await state.sort({ sortField: 'tenNhanVien', sortOrder: 1 });
    expect(api.getEmployees).toHaveBeenLastCalledWith({
      pageIndex: 1,
      pageSize: 10,
      sortField: 'tenNhanVien',
      sortDirection: 'ASC',
    });
  });
  it('loads history lazily for one employee and reuses the cached expanded page', async () => {
    const state = useContractWorkspace(() => true);
    await state.load();
    expect(api.getEmployeeContracts).not.toHaveBeenCalled();
    await state.expandHistory('000001');
    await state.expandHistory('000001');
    expect(api.getEmployeeContracts).toHaveBeenCalledTimes(1);
    expect(api.getEmployeeContracts).toHaveBeenCalledWith('000001', 1, 10);
  });
  it('paginates history independently and retains that page on re-expansion', async () => {
    const state = useContractWorkspace(() => true);
    await state.expandHistory('000001');
    api.getEmployeeContracts.mockResolvedValue(result([], 30, 2, 10));
    await state.historyPage('000001', { page: 1, rows: 10 });
    await state.expandHistory('000001');
    expect(api.getEmployeeContracts).toHaveBeenCalledTimes(2);
    expect(api.getEmployeeContracts).toHaveBeenLastCalledWith('000001', 2, 10);
    expect(state.page.value).toBe(1);
  });
  it('deduplicates concurrent expansion requests', async () => {
    const waiting = deferred<ReturnType<typeof result>>();
    api.getEmployeeContracts.mockReturnValue(waiting.promise);
    const state = useContractWorkspace(() => true);
    const first = state.expandHistory('000001');
    await state.expandHistory('000001');
    expect(api.getEmployeeContracts).toHaveBeenCalledTimes(1);
    waiting.resolve(result());
    await first;
  });
  it('supports retrying history failures without changing the list', async () => {
    api.getEmployeeContracts.mockRejectedValueOnce(new Error('History offline'));
    const state = useContractWorkspace(() => true);
    await state.expandHistory('000001');
    expect(state.histories['000001'].error).toBeTruthy();
    await state.expandHistory('000001');
    expect(state.histories['000001'].loaded).toBe(true);
    expect(api.getEmployees).not.toHaveBeenCalled();
  });
  it('ignores history arriving after filters change', async () => {
    const waiting = deferred<ReturnType<typeof result>>();
    api.getEmployeeContracts.mockReturnValue(waiting.promise);
    const state = useContractWorkspace(() => true);
    const first = state.expandHistory('000001');
    await state.search();
    waiting.resolve(result());
    await first;
    expect(state.histories['000001']).toBeUndefined();
  });
  it('ignores old employee results after switching to contracts', async () => {
    const waiting = deferred<ReturnType<typeof result>>();
    api.getEmployees.mockReturnValue(waiting.promise);
    const state = useContractWorkspace(() => true);
    const first = state.load();
    api.getList.mockResolvedValue(result([{ id: 'HD2' }], 3));
    await state.switchMode('contracts');
    waiting.resolve(result([{ maNhanVien: '000001' }], 99));
    await first;
    expect(state.total.value).toBe(3);
    expect(state.contracts.value[0].id).toBe('HD2');
    expect(state.employees.value).toEqual([]);
  });
  it('keeps statistic errors independent of the employee list and supports zero counts', async () => {
    api.getStatistics.mockRejectedValueOnce(new Error('Statistics offline'));
    const state = useContractWorkspace(() => true);
    await state.refresh();
    expect(state.statisticsError.value).toBeTruthy();
    expect(state.error.value).toBe('');
    expect(state.total.value).toBe(21);
    api.getStatistics.mockResolvedValue({
      tongNhanVien: 0,
      tongHopDong: 0,
      dangHieuLuc: 0,
      sapHetHan: 0,
    });
    await state.loadStatistics();
    expect(state.statistics.value?.tongHopDong).toBe(0);
  });
  it('returns list errors with no stale rows', async () => {
    api.getEmployees.mockRejectedValueOnce(new Error('List offline'));
    const state = useContractWorkspace(() => true);
    await state.load();
    expect(state.error.value).toBeTruthy();
    expect(state.total.value).toBe(0);
    expect(state.loading.value).toBe(false);
  });
  it('does not query when view permission is absent', async () => {
    const state = useContractWorkspace(() => false);
    await state.refresh();
    await state.expandHistory('000001');
    expect(api.getEmployees).not.toHaveBeenCalled();
    expect(api.getStatistics).not.toHaveBeenCalled();
    expect(api.getEmployeeContracts).not.toHaveBeenCalled();
  });
  it('invalidates history and in-flight results on dispose', async () => {
    const waiting = deferred<ReturnType<typeof result>>();
    api.getEmployees.mockReturnValue(waiting.promise);
    const state = useContractWorkspace(() => true);
    const first = state.load();
    state.dispose();
    waiting.resolve(result([{ maNhanVien: '000001' }]));
    await first;
    expect(state.employees.value).toEqual([]);
  });
});

it('uses pagination metadata returned by employee and contract APIs', async () => {
  const state = useContractWorkspace(() => true);
  api.getEmployees.mockResolvedValue(result([], 30, 2, 20));
  await state.load();
  expect(state.page.value).toBe(2);
  expect(state.pageSize.value).toBe(20);
  expect(state.total.value).toBe(30);
  api.getList.mockResolvedValue(result([], 40, 1, 10));
  await state.switchMode('contracts');
  expect(state.page.value).toBe(1);
  expect(state.pageSize.value).toBe(10);
  expect(state.total.value).toBe(40);
});

const employeeRow = (code: string): ContractEmployeeRow => ({
  maNhanVien: code,
  tenNhanVien: 'Nhân viên ' + code,
  soLuongHopDong: 2,
  soHopDongHieuLuc: 1,
  coNhieuHopDongHieuLuc: false,
});
describe('separate employee and contract tables', () => {
  it('waits for an employee selection before loading the contract table', async () => {
    const state = useContractWorkspace(() => true);
    await state.load();
    expect(state.selectedEmployee.value).toBeNull();
    expect(api.getEmployeeContracts).not.toHaveBeenCalled();
    await state.selectEmployee(employeeRow('000001'));
    expect(state.selectedEmployee.value?.maNhanVien).toBe('000001');
    expect(api.getEmployeeContracts).toHaveBeenCalledWith('000001', 1, 10);
  });
  it('shows the latest clicked employee even if earlier requests finish later', async () => {
    const earlier = deferred<ReturnType<typeof result>>();
    api.getEmployeeContracts.mockImplementation((code: string) =>
      code === '000001' ? earlier.promise : Promise.resolve(result([{ id: 'B' }])),
    );
    const state = useContractWorkspace(() => true);
    const first = state.selectEmployee(employeeRow('000001'));
    await state.selectEmployee(employeeRow('000002'));
    expect(state.selectedHistory.value?.items[0].id).toBe('B');
    earlier.resolve(result([{ id: 'A' }]));
    await first;
    expect(state.selectedEmployee.value?.maNhanVien).toBe('000002');
    expect(state.selectedHistory.value?.items[0].id).toBe('B');
  });
  it('reuses an employee contract page when selecting that employee again', async () => {
    const state = useContractWorkspace(() => true);
    await state.selectEmployee(employeeRow('000001'));
    await state.selectEmployee(employeeRow('000001'));
    expect(api.getEmployeeContracts).toHaveBeenCalledTimes(1);
  });
  it('filters both modes by the shared department and retains it when switching', async () => {
    const state = useContractWorkspace(() => true);
    await state.selectDepartment(' IT ');
    expect(api.getEmployees).toHaveBeenLastCalledWith({
      maBoPhan: 'IT',
      pageIndex: 1,
      pageSize: 10,
    });
    await state.switchMode('contracts');
    expect(api.getList).toHaveBeenLastCalledWith({ maBoPhan: 'IT', pageIndex: 1, pageSize: 10 });
    expect(state.department.value).toBe('IT');
    await state.selectDepartment('');
    expect(api.getList).toHaveBeenLastCalledWith({ pageIndex: 1, pageSize: 10 });
  });
  it('clears the selected employee when a department/page/filter changes', async () => {
    const state = useContractWorkspace(() => true);
    await state.selectEmployee(employeeRow('000001'));
    await state.selectDepartment('IT');
    expect(state.selectedEmployee.value).toBeNull();
    await state.selectEmployee(employeeRow('000001'));
    await state.changePage({ page: 1, rows: 10 });
    expect(state.selectedEmployee.value).toBeNull();
    await state.selectEmployee(employeeRow('000001'));
    await state.search();
    expect(state.selectedEmployee.value).toBeNull();
  });
  it('changes department without applying unfinished search edits', async () => {
    const state = useContractWorkspace(() => true);
    state.filters.keyword = 'Applied';
    await state.search();
    state.filters.keyword = 'Draft';
    await state.selectDepartment('IT');
    expect(api.getEmployees).toHaveBeenLastCalledWith(
      expect.objectContaining({ keyword: 'Applied', maBoPhan: 'IT' }),
    );
  });
  it('refreshes the selected employee and its contract table after a contract changes', async () => {
    const row = employeeRow('000001');
    api.getEmployees.mockResolvedValue(result([row]));
    const state = useContractWorkspace(() => true);
    await state.load();
    await state.selectEmployee(row);
    await state.refresh();
    expect(state.selectedEmployee.value?.maNhanVien).toBe('000001');
    expect(api.getEmployeeContracts).toHaveBeenCalledTimes(2);
  });
  it('reset clears the shared department in both modes', async () => {
    const state = useContractWorkspace(() => true);
    await state.selectDepartment('IT');
    await state.switchMode('contracts');
    await state.reset();
    expect(state.department.value).toBe('');
    expect(state.filters.maBoPhan).toBe('');
    expect(api.getList).toHaveBeenLastCalledWith({ pageIndex: 1, pageSize: 10 });
  });
});

it('updates the visible contract table reactively after the first employee request completes', async () => {
  const waiting = deferred<ReturnType<typeof result>>();
  api.getEmployeeContracts.mockReturnValue(waiting.promise);
  const state = useContractWorkspace(() => true);
  let loading = false;
  let count = 0;
  const stop = watchEffect(() => {
    loading = state.selectedHistory.value?.loading ?? false;
    count = state.selectedHistory.value?.items.length ?? 0;
  });
  const selected = state.selectEmployee(employeeRow('000001'));
  await nextTick();
  expect(loading).toBe(true);
  waiting.resolve(result([{ id: 'A' }], 1));
  await selected;
  await nextTick();
  expect(loading).toBe(false);
  expect(count).toBe(1);
  stop();
});
