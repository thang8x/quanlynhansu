import { beforeEach, expect, it, vi } from 'vitest';
import { print } from 'graphql';
import { getPayrollPeriod, getPayrollAttendancePeriod, savePayrollPeriod, changePayrollStatus } from './payroll-period.service';

const api = vi.hoisted(() => ({ query: vi.fn(), mutate: vi.fn(), periods: vi.fn(), createPeriod: vi.fn() }));
vi.mock('@/services/graphql/apollo', () => ({ apolloClient: api }));
vi.mock('@/modules/attendance-periods/period.service', async (original) => ({
  ...await original<typeof import('@/modules/attendance-periods/period.service')>(),
  listPeriods: api.periods, createPeriod: api.createPeriod,
}));
beforeEach(() => { vi.clearAllMocks(); api.query.mockReset(); api.mutate.mockReset(); api.periods.mockReset(); api.createPeriod.mockReset(); });

it('reuses the matching month without creating another attendance period', async () => {
  api.periods.mockResolvedValue([{ id: '5' }]);
  await expect(getPayrollAttendancePeriod('2026-11', true)).resolves.toEqual({ id: '5' });
  expect(api.periods).toHaveBeenCalledWith({ nam: 2026, thang: 11, trangThai: null });
  expect(api.createPeriod).not.toHaveBeenCalled();
});

it('only creates a missing period on save and uses the complete calendar month', async () => {
  api.periods.mockResolvedValue([]);
  await expect(getPayrollAttendancePeriod('2028-02')).resolves.toBeNull();
  expect(api.createPeriod).not.toHaveBeenCalled();
  api.createPeriod.mockResolvedValue({ id: '6' });
  await expect(getPayrollAttendancePeriod('2028-02', true)).resolves.toEqual({ id: '6' });
  expect(api.createPeriod).toHaveBeenCalledExactlyOnceWith({
    nam: 2028, thang: 2, tuNgay: '2028-02-01', denNgay: '2028-02-29', ghiChu: null,
  });
});

it('reuses the period created by a concurrent save', async () => {
  api.periods.mockResolvedValueOnce([]).mockResolvedValueOnce([{ id: '7' }]);
  api.createPeriod.mockRejectedValue(new Error('KY_CHAM_CONG_DUPLICATE'));
  await expect(getPayrollAttendancePeriod('2026-11', true)).resolves.toEqual({ id: '7' });
});

it('propagates creation failures instead of saving without an attendance period', async () => {
  api.periods.mockResolvedValue([]);
  api.createPeriod.mockRejectedValue(new Error('Không thể tạo kỳ công.'));
  await expect(getPayrollAttendancePeriod('2026-11', true)).rejects.toThrow('Không thể tạo kỳ công.');
});

it('distinguishes a missing period from a failed lookup', async () => {
  api.query.mockResolvedValueOnce({ data: { thongTinKyLuong: { isResults: true, data: null } } });
  await expect(getPayrollPeriod('2026-11')).resolves.toBeNull();
  api.query.mockResolvedValueOnce({ data: { thongTinKyLuong: { isResults: false, message: 'Không có quyền.' } } });
  await expect(getPayrollPeriod('2026-11')).rejects.toThrow('Không có quyền.');
});

it('creates or updates with exact bigint IDs and the same input fields', async () => {
  const input = { nam: 2026, thang: 11, kyChamCongId: '9007199254740993', tienTe: 'VND' };
  api.mutate.mockResolvedValueOnce({ data: { createKyLuong: { isResults: true, data: { id: '42' } } } });
  await savePayrollPeriod(null, input);
  let operation = print(api.mutate.mock.lastCall![0].mutation);
  expect(operation).toContain('createKyLuong');
  expect(operation).toContain('kyChamCongId: 9007199254740993');
  api.mutate.mockResolvedValueOnce({ data: { updateKyLuong: { isResults: true, data: { id: '42' } } } });
  await savePayrollPeriod('42', input);
  operation = print(api.mutate.mock.lastCall![0].mutation);
  expect(operation).toContain('updateKyLuong');
  expect(operation).toContain('id: 42');
});

it('uses the common status API and shows the backend transition error', async () => {
  api.mutate.mockResolvedValueOnce({ data: { updateTrangThaiKyLuong: { isResults: false, message: 'Kỳ phải đang RUNNING.' } } });
  await expect(changePayrollStatus('42', 'LOCK')).rejects.toThrow('Kỳ phải đang RUNNING.');
  expect(print(api.mutate.mock.lastCall![0].mutation)).toContain('tinhTrang: "LOCK"');
});
