import { effectScope, nextTick, ref, type Ref } from 'vue';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useServiceChargeWorkspace } from './useServiceChargeWorkspace';

const api = vi.hoisted(() => ({ period: vi.fn(), staff: vi.fn(), allocate: vi.fn() }));
vi.mock('@/services/modules/service-charge.service', () => ({
  getServiceChargePeriod: api.period,
  getServiceChargeStaff: api.staff,
  allocateServiceCharge: api.allocate,
  serviceChargeCurrentMonth: () => '2026-11',
}));
vi.mock('@/utils/error-message', () => ({ getApiErrorMessage: (error: Error) => error.message }));
const scopes: ReturnType<typeof effectScope>[] = [];
function workspace(period?: Ref<string>) {
  const scope = effectScope();
  scopes.push(scope);
  return scope.run(() => useServiceChargeWorkspace(period))!;
}
beforeEach(() => vi.resetAllMocks());
afterEach(() => {
  scopes.splice(0).forEach((s) => s.stop());
});
const master = { id: '21', kyLuong: '42', nam: 2026, thang: 11, trangThai: 'FIXING' };
const page = { items: [], totalCount: 0, tongTienSC: 0, page: 1, pageSize: 20 };

it('uses the month selected in payroll and reloads when that month changes', async () => {
  api.period.mockResolvedValue(master);
  api.staff.mockResolvedValue(page);
  const selected = ref('2026-10');
  const state = workspace(selected);
  await state.load();
  expect(api.period).toHaveBeenLastCalledWith('2026-10', expect.any(AbortSignal));
  selected.value = '2026-09';
  await nextTick();
  expect(api.period).toHaveBeenLastCalledWith('2026-09', expect.any(AbortSignal));
});

it('does not fetch staff or run allocation when the month has no master', async () => {
  api.period.mockResolvedValue(null);
  const state = workspace();
  await state.load();
  await state.allocate();
  expect(state.master.value).toBeNull();
  expect(state.loadError.value).toBe('');
  expect(api.staff).not.toHaveBeenCalled();
  expect(api.allocate).not.toHaveBeenCalled();
});

it('loads existing staff on initialization then refreshes page one after successful allocation', async () => {
  api.period.mockResolvedValue(master);
  api.staff.mockResolvedValue(page);
  api.allocate.mockResolvedValue({ isResults: true, data: { result: 1, msg: 'Đã phân bổ' } });
  const state = workspace();
  await state.load();
  expect(api.staff).toHaveBeenCalledWith('21', 1, 20, expect.any(AbortSignal));
  await state.allocate();
  expect(api.allocate).toHaveBeenCalledWith(master);
  expect(api.staff).toHaveBeenCalledTimes(2);
  expect(state.success.value).toBe(true);
  expect(state.notice.value).toBe('Đã phân bổ');
});

it('shows stored procedure failure without refreshing or pretending success', async () => {
  api.period.mockResolvedValue(master);
  api.staff.mockResolvedValue(page);
  api.allocate.mockResolvedValue({
    isResults: false,
    data: { result: -1, msg: 'Kỳ chưa có công' },
  });
  const state = workspace();
  await state.load();
  await state.allocate();
  expect(api.staff).toHaveBeenCalledTimes(1);
  expect(state.success.value).toBe(false);
  expect(state.notice.value).toBe('Kỳ chưa có công');
});

it('keeps successful allocation separate from a failed list refresh', async () => {
  api.period.mockResolvedValue(master);
  api.staff.mockResolvedValueOnce(page).mockRejectedValueOnce(new Error('Lỗi tải danh sách'));
  api.allocate.mockResolvedValue({ isResults: true, data: { result: 1, msg: 'Đã phân bổ' } });
  const state = workspace();
  await state.load();
  await state.allocate();
  expect(state.success.value).toBe(true);
  expect(state.listError.value).toBe('Lỗi tải danh sách');
  expect(state.notice.value).toBe('Đã phân bổ');
});

it('prevents double submissions while the procedure is running', async () => {
  api.period.mockResolvedValue(master);
  api.staff.mockResolvedValue(page);
  let finish!: (value: unknown) => void;
  api.allocate.mockImplementation(
    () =>
      new Promise((resolve) => {
        finish = resolve;
      }),
  );
  const state = workspace();
  await state.load();
  const first = state.allocate();
  await state.allocate();
  expect(api.allocate).toHaveBeenCalledTimes(1);
  finish({ isResults: true, data: { result: 1, msg: 'OK' } });
  await first;
});

it('rejects a stale master response after a reload', async () => {
  let finish!: (value: unknown) => void;
  api.period
    .mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finish = resolve;
        }),
    )
    .mockResolvedValueOnce(null);
  const state = workspace();
  const first = state.load();
  await state.load();
  finish(master);
  await first;
  expect(state.master.value).toBeNull();
  expect(api.staff).not.toHaveBeenCalled();
});
