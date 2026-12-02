import { createSSRApp, defineComponent, h, nextTick } from 'vue';
import { renderToString } from '@vue/server-renderer';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { EmployeeDto } from '@/types/employee.type';
import type { CreateContractInput } from '@/types/contract-api';
import { emptyContractForm } from '@/utils/contract-api';
const mocks = vi.hoisted(() => ({
  create: vi.fn(), update: vi.fn(), hasInsuranceRecord: vi.fn(), getById: vi.fn(),
  getEmployeeHistory: vi.fn(), getEmployeeDetail: vi.fn(), push: vi.fn(), confirm: vi.fn(),
  success: vi.fn(), error: vi.fn(),
  submit: undefined as undefined | ((input: CreateContractInput) => Promise<void>), insuranceVisible: false,
}));
vi.mock('vue-router', () => ({
  useRoute: () => ({ query: {} }), useRouter: () => ({ push: mocks.push }),
  onBeforeRouteLeave: vi.fn(),
}));
vi.mock('@/services/modules/contract.service', () => ({ contractService: mocks }));
vi.mock('@/services/modules/employee.service', () => ({ employeeService: mocks }));
vi.mock('@/composables/useContractPermission', () => ({ useContractPermission: () => () => true }));
vi.mock('@/composables/useToast', () => ({ useToast: () => mocks }));
vi.mock('@/composables/useConfirm', () => ({ useConfirm: () => mocks.confirm }));
vi.mock('@/components/contracts/ContractForm.vue', () => ({ default: defineComponent({ render: () => h('div') }) }));
vi.mock('@/components/contracts/ContractInsuranceDeclarationDialog.vue', () => ({ default: defineComponent({
  props: ['visible'], setup: (props) => () => { mocks.insuranceVisible = props.visible; return h('div'); },
}) }));
import ContractCreateView from './ContractCreateView.vue';
type ViewState = {
  contractEmployee?: EmployeeDto;
  employeeProfileError: string;
  save: (input: CreateContractInput) => Promise<void>;
  initialDepartment: string;
  editInitial: CreateContractInput;
  insuranceDialogVisible: boolean;
};
let viewState: ViewState;
async function flush() { for (let i = 0; i < 15; i++) await Promise.resolve(); await nextTick(); }
async function mount(mode = 'INSERT') {
  const app = createSSRApp(ContractCreateView, { mode, contractId: 'HD1' });
  app.component('RouterLink', { render: () => h('a') });
  app.mixin({ created() {
    if (!this.$parent) viewState = (this.$ as unknown as { setupState: ViewState }).setupState;
  } });
  await renderToString(app);
  await flush();
  mocks.submit = viewState.save;
}
const input = () => ({ ...emptyContractForm(), maNhanVien: 'NV0001', maLoaiHopDong: '07004' });
beforeEach(() => {
  vi.clearAllMocks(); mocks.insuranceVisible = false; mocks.submit = undefined;
  mocks.create.mockResolvedValue({ success: true, message: 'Saved', data: { id: 'HD1' } });
  mocks.update.mockResolvedValue({ success: true, message: 'Saved', data: { id: 'HD1' } });
  mocks.getById.mockResolvedValue({ ...input(), id: 'HD1', maChucVu: '' });
  mocks.getEmployeeDetail.mockResolvedValue({ maNhanVien: 'NV0001', hoTen: 'Employee A', email: 'a@example.com', maBoPhan: 'BP1', maChucVu: 'CV1' });
  mocks.getEmployeeHistory.mockResolvedValue([{ id: 'HD1', maBoPhan: 'BP2', maChucVu: 'CV2' }]);
  mocks.hasInsuranceRecord.mockResolvedValue(true);
  mocks.confirm.mockImplementation((accept) => accept());
});

describe('contract save and insurance workflow', () => {
  it('hydrates department and position before showing the edit form', async () => {
    await mount('EDIT');
    expect(viewState.initialDepartment).toBe('BP2');
    expect(viewState.editInitial).toMatchObject({ maChucVu: 'CV2' });
  });
  it.each(['INSERT', 'EDIT'])('checks insurance after a successful %s save for any contract type', async (mode) => {
    await mount(mode);
    await mocks.submit!(input()); await flush();
    const mutation = mode === 'EDIT' ? mocks.update : mocks.create;
    expect(mutation).toHaveBeenCalledOnce();
    expect(mocks.hasInsuranceRecord).toHaveBeenCalledWith('NV0001');
    expect(mutation.mock.invocationCallOrder[0]).toBeLessThan(mocks.hasInsuranceRecord.mock.invocationCallOrder[0]);
    expect(mocks.confirm).not.toHaveBeenCalled();
    expect(viewState.insuranceDialogVisible).toBe(false);
    expect(mocks.push).toHaveBeenCalledWith('/contracts/HD1');
  });
  it('prompts and opens insurance creation only for data=false', async () => {
    mocks.hasInsuranceRecord.mockResolvedValue(false);
    await mount(); await mocks.submit!(input()); await flush();
    expect(mocks.confirm).toHaveBeenCalledOnce();
    expect(viewState.insuranceDialogVisible).toBe(true);
    expect(mocks.push).not.toHaveBeenCalled();
  });
  it('allows declining insurance creation after saving', async () => {
    mocks.hasInsuranceRecord.mockResolvedValue(false);
    mocks.confirm.mockImplementation((_, options) => options.reject());
    await mount(); await mocks.submit!(input()); await flush();
    expect(viewState.insuranceDialogVisible).toBe(false);
    expect(mocks.push).toHaveBeenCalledWith('/contracts/HD1');
  });
  it('does not check insurance when the contract mutation fails', async () => {
    mocks.create.mockResolvedValue({ success: false, message: 'Failed' });
    await mount(); await mocks.submit!(input());
    expect(mocks.hasInsuranceRecord).not.toHaveBeenCalled();
    expect(mocks.confirm).not.toHaveBeenCalled();
  });
  it('keeps a failed insurance check separate from a missing insurance record and prevents duplicate saves', async () => {
    mocks.hasInsuranceRecord.mockRejectedValue(new Error('Offline'));
    await mount(); const submit = mocks.submit!;
    await submit(input()); await flush(); await submit(input());
    expect(mocks.create).toHaveBeenCalledOnce();
    expect(mocks.confirm).not.toHaveBeenCalled();
    expect(viewState.insuranceDialogVisible).toBe(false);
    expect(mocks.error).toHaveBeenCalled();
  });
});


describe('contract profile information in read and edit modes', () => {
  it.each(['READ', 'EDIT'])('loads the employee profile from its API in %s mode', async (mode) => {
    await mount(mode);
    expect(mocks.getEmployeeDetail).toHaveBeenCalledWith('NV0001');
    expect(viewState.contractEmployee).toMatchObject({ maNhanVien: 'NV0001', hoTen: 'Employee A', email: 'a@example.com' });
  });
  it('keeps the contract available and reports an employee API failure', async () => {
    mocks.getEmployeeDetail.mockRejectedValue(new Error('Offline'));
    await mount('READ');
    expect(viewState.contractEmployee).toBeUndefined();
    expect(viewState.employeeProfileError).not.toBe('');
  });
});
