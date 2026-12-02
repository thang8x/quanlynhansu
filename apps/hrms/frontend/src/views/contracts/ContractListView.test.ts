import { createSSRApp, defineComponent, h, nextTick } from 'vue';
import { renderToString } from '@vue/server-renderer';
import { beforeEach, describe, expect, it, vi } from 'vitest';
const mocks = vi.hoisted(() => ({
  getEmployees: vi.fn(),
  getList: vi.fn(),
  getStatistics: vi.fn(),
  getEmployeeContracts: vi.fn(),
  getCatalogs: vi.fn(),
  push: vi.fn(),
  replace: vi.fn(),
  query: {} as Record<string, string>,
}));
vi.mock('@/services/modules/contract.service', () => ({ contractService: mocks }));
vi.mock('vue-router', () => ({
  useRoute: () => ({ query: mocks.query }),
  useRouter: () => ({ push: mocks.push, replace: mocks.replace }),
}));
vi.mock('@/composables/useContractPermission', () => ({ useContractPermission: () => () => true }));
vi.mock('primevue/select', () => ({ default: defineComponent({ render: () => h('select') }) }));
vi.mock('primevue/inputtext', () => ({ default: defineComponent({ render: () => h('input') }) }));
vi.mock('@/components/common/AppDatePicker.vue', () => ({
  default: defineComponent({ render: () => h('input') }),
}));
vi.mock('@/components/common/AppButton.vue', () => ({
  default: defineComponent({ render: () => h('button') }),
}));
vi.mock('@/components/common/AppKpiCard.vue', () => ({
  default: defineComponent({ render: () => h('div') }),
}));
vi.mock('@/components/common/AppDrawer.vue', () => ({
  default: defineComponent({ render: () => h('aside') }),
}));
vi.mock('@/components/contracts/ContractEmployeeTable.vue', () => ({
  default: defineComponent({ render: () => h('div') }),
}));
vi.mock('@/components/contracts/ContractRowsTable.vue', () => ({
  default: defineComponent({ render: () => h('div') }),
}));
vi.mock('@/components/contracts/ContractDashboard.vue', () => ({
  default: defineComponent({ render: () => h('div') }),
}));
vi.mock('@/components/contracts/ContractInspector.vue', () => ({
  default: defineComponent({ render: () => h('div') }),
}));
import ContractListView from './ContractListView.vue';
type State = {
  mode: string;
  activeTab: 'dashboard' | 'contracts';
  activateTab: (tab: 'dashboard' | 'contracts') => void;
  browseDashboard: (filter: {
    maLoaiHopDong?: string;
    maBoPhan?: string;
    chiSapHetHan?: boolean;
    trangThaiHopDong?: string;
  }) => Promise<void>;
  clearExpiryFilter: () => Promise<void>;
  selectedEmployee: { maNhanVien: string } | null;
  department: string;
  chooseDepartment: (code: string) => Promise<void> | void;
  chooseEmployee: (row: {
    maNhanVien: string;
    tenNhanVien: string;
    soLuongHopDong: number;
    soHopDongHieuLuc: number;
    coNhieuHopDongHieuLuc: boolean;
  }) => Promise<void> | void;
  switchMode: (mode: 'employees' | 'contracts') => Promise<void> | void;
  departmentSearch: string;
  visibleDepartments: { value: string; label: string }[];
  visible: boolean;
  busy: boolean;
  preview: { id: string };
  filters: Record<string, string>;
  invalidDates: Record<string, boolean>;
  filterError: string;
  open: (row: { id: string; maNhanVien: string }) => void;
  close: (visible: boolean) => void;
  setDate: (key: 'tuNgay', value: Date) => void;
  applySearch: () => Promise<void> | void;
  resetFilters: () => Promise<void> | void;
};
let state: State;
async function mount(initialContractId?: string, section: 'dashboard' | 'contracts' = 'contracts') {
  const app = createSSRApp(ContractListView, { initialContractId });
  app.mixin({
    created() {
      if (!this.$parent) state = (this.$ as unknown as { setupState: State }).setupState;
    },
  });
  await renderToString(app);
  for (let i = 0; i < 20; i++) await Promise.resolve();
  await nextTick();
  if (section === 'contracts') {
    state.activateTab('contracts');
    for (let i = 0; i < 20; i++) await Promise.resolve();
    await nextTick();
  }
}
beforeEach(() => {
  vi.clearAllMocks();
  mocks.query = {};
  mocks.getEmployees.mockResolvedValue({ items: [], totalRecords: 0 });
  mocks.getList.mockResolvedValue({ items: [], totalRecords: 0 });
  mocks.getStatistics.mockResolvedValue({
    tongNhanVien: 0,
    tongHopDong: 0,
    dangHieuLuc: 0,
    sapHetHan: 0,
  });
  mocks.getCatalogs.mockResolvedValue({ types: [], departments: [], positions: [] });
});
describe('contract list integration', () => {
  it('loads employee mode, statistics and catalogs without fetching any history or contract details', async () => {
    await mount();
    expect(state.mode).toBe('employees');
    expect(mocks.getEmployees).toHaveBeenCalledOnce();
    expect(mocks.getStatistics).not.toHaveBeenCalled();
    expect(mocks.getList).not.toHaveBeenCalled();
    expect(mocks.getEmployeeContracts).not.toHaveBeenCalled();
  });
  it('opens the existing inspector for a selected contract and prevents changes during a mutation', async () => {
    await mount();
    state.open({ id: 'HD1', maNhanVien: '000001' });
    expect(state.visible).toBe(true);
    expect(state.preview.id).toBe('HD1');
    state.busy = true;
    state.open({ id: 'HD2', maNhanVien: '000002' });
    state.close(false);
    expect(state.preview.id).toBe('HD1');
    expect(state.visible).toBe(true);
  });
  it('preserves initial contract deep links', async () => {
    await mount('HD1');
    expect(state.visible).toBe(true);
    expect(state.preview.id).toBe('HD1');
  });
  it('removes only the contract query when closing details', async () => {
    mocks.query = { contract: 'HD1', search: 'An' };
    await mount();
    state.close(false);
    expect(mocks.replace).toHaveBeenCalledWith({ path: '/contracts', query: { search: 'An' } });
  });
  it('serializes date picker selection as a calendar date', async () => {
    await mount();
    state.setDate('tuNgay', new Date(2026, 0, 2));
    await state.applySearch();
    expect(mocks.getEmployees).toHaveBeenLastCalledWith(
      expect.objectContaining({ tuNgay: '2026-01-02' }),
    );
  });
  it('blocks incomplete masked dates and clears them on reset', async () => {
    await mount();
    state.invalidDates.tuNgay = true;
    await state.applySearch();
    expect(state.filterError).toBeTruthy();
    expect(mocks.getEmployees).toHaveBeenCalledTimes(1);
    await state.resetFilters();
    expect(state.invalidDates).toEqual({});
    expect(state.filterError).toBe('');
    expect(mocks.getEmployees).toHaveBeenCalledTimes(2);
  });
});

it('selects one employee and loads contracts in a separate table', async () => {
  mocks.getEmployeeContracts.mockResolvedValue({
    items: [],
    pageIndex: 1,
    pageSize: 10,
    totalRecords: 2,
  });
  await mount();
  await state.chooseEmployee({
    maNhanVien: '000001',
    tenNhanVien: 'Nguyễn An',
    soLuongHopDong: 2,
    soHopDongHieuLuc: 1,
    coNhieuHopDongHieuLuc: false,
  });
  expect(state.selectedEmployee?.maNhanVien).toBe('000001');
  expect(mocks.getEmployeeContracts).toHaveBeenCalledWith('000001', 1, 10);
});
it('shares sidebar department selection between both display modes', async () => {
  await mount();
  await state.chooseDepartment('IT');
  expect(mocks.getEmployees).toHaveBeenLastCalledWith(expect.objectContaining({ maBoPhan: 'IT' }));
  await state.switchMode('contracts');
  expect(mocks.getList).toHaveBeenLastCalledWith(expect.objectContaining({ maBoPhan: 'IT' }));
});
it('searches the real department catalog by code or Vietnamese name without accents', async () => {
  mocks.getCatalogs.mockResolvedValue({
    types: [],
    positions: [],
    departments: [
      { value: 'HR', label: 'Nhân sự' },
      { value: 'IT', label: 'Công nghệ thông tin' },
    ],
  });
  await mount();
  state.departmentSearch = 'nhan su';
  expect(state.visibleDepartments.map((item) => item.value)).toEqual(['HR']);
  state.departmentSearch = 'IT';
  expect(state.visibleDepartments.map((item) => item.value)).toEqual(['IT']);
});

describe('dashboard and contracts navigation', () => {
  it('defaults to Dashboard without loading hidden employee or contract lists', async () => {
    await mount(undefined, 'dashboard');
    expect(state.activeTab).toBe('dashboard');
    expect(mocks.getEmployees).not.toHaveBeenCalled();
    expect(mocks.getList).not.toHaveBeenCalled();
  });
  it('loads the contract workspace once and preserves it when switching tabs', async () => {
    await mount(undefined, 'dashboard');
    state.activateTab('contracts');
    for (let i = 0; i < 20; i++) await Promise.resolve();
    state.activateTab('dashboard');
    state.activateTab('contracts');
    expect(mocks.getEmployees).toHaveBeenCalledOnce();
  });
  it('opens the contract list filtered by a chart category', async () => {
    await mount(undefined, 'dashboard');
    await state.browseDashboard({ maLoaiHopDong: '07001' });
    expect(state.activeTab).toBe('contracts');
    expect(state.mode).toBe('contracts');
    expect(mocks.getList).toHaveBeenLastCalledWith(
      expect.objectContaining({ maLoaiHopDong: '07001' }),
    );
  });
  it('opens the contract list filtered by department', async () => {
    await mount(undefined, 'dashboard');
    await state.browseDashboard({ maBoPhan: 'IT' });
    expect(state.department).toBe('IT');
    expect(mocks.getList).toHaveBeenLastCalledWith(expect.objectContaining({ maBoPhan: 'IT' }));
  });
  it('keeps the expiry shortcut as a real server filter and allows clearing it', async () => {
    await mount(undefined, 'dashboard');
    await state.browseDashboard({ chiSapHetHan: true });
    expect(mocks.getList).toHaveBeenLastCalledWith(
      expect.objectContaining({
        trangThaiHopDong: 'ACTIVE',
        ngayBatDauDen: expect.any(String),
        ngayKetThucTu: expect.any(String),
        ngayKetThucDen: expect.any(String),
      }),
    );
    expect(mocks.getList.mock.calls.at(-1)?.[0]).not.toHaveProperty('chiSapHetHan');
    await state.clearExpiryFilter();
    expect(mocks.getList.mock.calls.at(-1)?.[0]).not.toHaveProperty('chiSapHetHan');
  });
});
