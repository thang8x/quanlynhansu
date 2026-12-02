import { createSSRApp, defineComponent, h, nextTick } from 'vue';
import { renderToString } from '@vue/server-renderer';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { HrRecord } from '@/types/common';
import { emptyEmployeeHistory, type EmployeeHistory } from '@/types/employee-history';
const mocks = vi.hoisted(() => ({
  source: vi.fn(),
  createFrom: vi.fn(),
  generateCode: vi.fn(),
  masterCodes: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  push: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
  confirm: vi.fn(),
  query: {} as Record<string, string>,
  accept: undefined as undefined | (() => Promise<void>),
}));
vi.mock('vue-router', () => ({
  useRoute: () => ({ meta: {}, params: {}, query: mocks.query, fullPath: '/employees/new' }),
  useRouter: () => ({ push: mocks.push }),
}));
vi.mock('@/services/modules/recruitment.service', () => ({
  recruitmentService: {
    getEmployeeSource: mocks.source,
    createEmployeeFromRecruitment: mocks.createFrom,
  },
}));
vi.mock('@/services/modules/employee.service', () => ({ employeeService: mocks }));
vi.mock('@/composables/usePermission', () => ({ usePermission: () => ({ can: () => true }) }));
vi.mock('@/composables/useToast', () => ({ useToast: () => mocks }));
vi.mock('@/composables/useConfirm', () => ({ useConfirm: () => mocks.confirm }));
vi.mock('@/components/employees/EmployeeProfileForm.vue', () => ({
  default: defineComponent({ render: () => h('div') }),
}));
vi.mock('@/components/common/AppLoading.vue', () => ({
  default: defineComponent({ render: () => h('div') }),
}));
vi.mock('@/components/common/AppErrorState.vue', () => ({
  default: defineComponent({ render: () => h('div') }),
}));
vi.mock('@/components/common/AppButton.vue', () => ({
  default: defineComponent({ render: () => h('button') }),
}));
import EmployeeCreateView from './EmployeeCreateView.vue';
type State = {
  record: HrRecord;
  loading: boolean;
  busy: boolean;
  error: string;
  save: (record: HrRecord, history?: EmployeeHistory) => void;
};
let state: State;
async function flush() {
  for (let i = 0; i < 20; i++) await Promise.resolve();
  await nextTick();
}
async function mount() {
  const app = createSSRApp(EmployeeCreateView);
  app.component('RouterLink', { render: () => h('a') });
  app.mixin({
    created() {
      if (!this.$parent) state = (this.$ as unknown as { setupState: State }).setupState;
    },
  });
  await renderToString(app);
  await flush();
}
beforeEach(() => {
  vi.clearAllMocks();
  mocks.query = { tuyenDungId: '42' };
  mocks.accept = undefined;
  mocks.masterCodes.mockResolvedValue([]);
  mocks.generateCode.mockResolvedValue('000999');
  mocks.source.mockResolvedValue({
    tuyenDungId: 42,
    maNhanVien: '000042',
    trangThai: '5',
    ho: 'Nguyễn',
    tenDem: 'Văn',
    ten: 'An',
    gioiTinh: 'O',
    ngaySinh: '1990-01-02T00:00:00',
    soCCCD: '001234567890',
    ngayCap: '2020-01-02T00:00:00',
    noiCap: '03001',
    ngayBatDauLamViec: '2026-09-01T00:00:00',
  });
  mocks.createFrom.mockResolvedValue({ isResults: true });
  mocks.create.mockResolvedValue({ isResults: true });
  mocks.confirm.mockImplementation((accept) => {
    mocks.accept = accept;
  });
});
describe('employee form from recruitment', () => {
  it('prefills the reserved employee code and nullable identity fields from the source', async () => {
    await mount();
    expect(mocks.source).toHaveBeenCalledWith('42');
    expect(mocks.generateCode).not.toHaveBeenCalled();
    expect(state.record).toMatchObject({
      code: '000042',
      birthDate: '1990-01-02',
      identityNumber: '001234567890',
      identityIssuedDate: '2020-01-02',
      identityIssuedPlace: '03001',
      startDate: '2026-09-01',
      gender: 'Khác',
    });
  });
  it('submits completed form and history using the reserved code', async () => {
    await mount();
    const history = emptyEmployeeHistory();
    state.save({ ...state.record, code: '000999', address: 'Địa chỉ người dùng nhập' }, history);
    await mocks.accept!();
    await flush();
    expect(mocks.createFrom).toHaveBeenCalledWith(
      '42',
      expect.objectContaining({ code: '000042', address: 'Địa chỉ người dùng nhập' }),
      history,
    );
    expect(mocks.create).not.toHaveBeenCalled();
    expect(mocks.push).toHaveBeenCalledWith('/employees');
  });
  it('allows retrying a failed employee save without confirming recruitment again', async () => {
    await mount();
    mocks.createFrom.mockRejectedValueOnce(new Error('Save failed'));
    state.save(state.record);
    await mocks.accept!();
    await flush();
    expect(mocks.push).not.toHaveBeenCalled();
    expect(state.busy).toBe(false);
    state.save(state.record);
    await mocks.accept!();
    await flush();
    expect(mocks.createFrom).toHaveBeenCalledTimes(2);
  });
  it('does not fall back to an unrelated new employee when the source fails', async () => {
    mocks.source.mockRejectedValueOnce(new Error('Not ready'));
    await mount();
    expect(state.error).toBeTruthy();
    expect(mocks.generateCode).not.toHaveBeenCalled();
    expect(mocks.createFrom).not.toHaveBeenCalled();
  });
  it('preserves the normal employee creation flow without a recruitment ID', async () => {
    mocks.query = {};
    await mount();
    expect(mocks.generateCode).toHaveBeenCalledOnce();
    expect(mocks.source).not.toHaveBeenCalled();
    state.save(state.record);
    await mocks.accept!();
    expect(mocks.create).toHaveBeenCalledOnce();
    expect(mocks.createFrom).not.toHaveBeenCalled();
  });
});
