import { effectScope, nextTick, ref, type EffectScope } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
const { getEmployeeDetail } = vi.hoisted(() => ({ getEmployeeDetail: vi.fn() }));
vi.mock('@/services/modules/employee.service', () => ({ employeeService: { getEmployeeDetail } }));
import { useContractEmployeeProfile } from './useContractEmployeeProfile';
import type { EmployeeDto } from '@/types/employee.type';
let scope: EffectScope;
function setup(code = '') {
  scope = effectScope();
  const employeeCode = ref(code);
  const initial = ref<EmployeeDto>();
  const result = scope.run(() =>
    useContractEmployeeProfile(
      () => employeeCode.value,
      () => initial.value,
    ),
  )!;
  return { ...result, employeeCode, initial };
}
beforeEach(() => getEmployeeDetail.mockReset());
afterEach(() => scope.stop());
describe('contract employee profile API', () => {
  it('loads the full profile by employee code and shares an in-flight request', async () => {
    const profile = {
      maNhanVien: 'NV1',
      hoTen: 'Employee A',
      gioiTinh: 'F',
      ngaySinh: '1990-01-02',
      diaChiThuongTru: 'Address',
      email: 'a@example.com',
      soDienThoai: '0900000001',
    };
    getEmployeeDetail.mockResolvedValue(profile);
    const state = setup('NV1');
    await state.load();
    expect(getEmployeeDetail).toHaveBeenCalledExactlyOnceWith('NV1');
    expect(state.employee.value).toEqual(profile);
    expect(state.loading.value).toBe(false);
  });
  it('clears previous details and ignores a late response after switching employees', async () => {
    let finishOld!: (value: EmployeeDto) => void;
    getEmployeeDetail
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            finishOld = resolve;
          }),
      )
      .mockResolvedValueOnce({ maNhanVien: 'NV2', hoTen: 'Employee B' });
    const state = setup('NV1');
    state.employeeCode.value = 'NV2';
    expect(state.employee.value).toBeUndefined();
    await state.load();
    finishOld({ maNhanVien: 'NV1', hoTen: 'Employee A' });
    await nextTick();
    await Promise.resolve();
    expect(state.employee.value?.maNhanVien).toBe('NV2');
  });
  it('reuses the profile loaded alongside contract details', async () => {
    const state = setup();
    state.initial.value = { maNhanVien: 'NV1', hoTen: 'Employee A' };
    state.employeeCode.value = 'NV1';
    await state.load();
    expect(getEmployeeDetail).not.toHaveBeenCalled();
    expect(state.employee.value).toEqual(state.initial.value);
  });
  it('clears personal data when the employee code is removed', async () => {
    getEmployeeDetail.mockResolvedValue({ maNhanVien: 'NV1', email: 'a@example.com' });
    const state = setup('NV1');
    await state.load();
    state.employeeCode.value = '';
    expect(state.employee.value).toBeUndefined();
    expect(state.error.value).toBe('');
  });
  it('shows errors and can retry without blocking the contract', async () => {
    getEmployeeDetail
      .mockRejectedValueOnce(new Error('Offline'))
      .mockResolvedValueOnce({ maNhanVien: 'NV1' });
    const state = setup('NV1');
    await state.load();
    expect(state.error.value).not.toBe('');
    expect(state.employee.value).toBeUndefined();
    await state.load(true);
    expect(state.error.value).toBe('');
    expect(state.employee.value?.maNhanVien).toBe('NV1');
  });
});
