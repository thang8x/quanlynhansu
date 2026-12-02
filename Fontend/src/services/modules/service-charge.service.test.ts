import { beforeEach, expect, it, vi } from 'vitest';
import { print } from 'graphql';
import {
  getServiceChargeConfig,
  saveServiceChargeConfig,
  getServiceChargePeriod,
  getServiceChargeStaff,
  allocateServiceCharge,
  serviceChargeCurrentMonth,
  type ServiceChargeConfig,
} from './service-charge.service';

const api = vi.hoisted(() => ({ query: vi.fn(), mutate: vi.fn() }));
vi.mock('@/services/graphql/apollo', () => ({ apolloClient: api }));
beforeEach(() => {
  vi.resetAllMocks();
});

it('uses Vietnam month at the UTC month boundary', () => {
  expect(serviceChargeCurrentMonth(new Date('2026-10-31T18:00:00Z'))).toBe('2026-11');
});

it('looks up the master by current month/year and distinguishes absent master from errors', async () => {
  api.query.mockResolvedValueOnce({
    data: { thongTinKyServiceCharge: { isResults: true, data: null } },
  });
  await expect(getServiceChargePeriod('2026-11')).resolves.toBeNull();
  expect(print(api.query.mock.lastCall![0].query)).toContain('nam: 2026, thang: 11');
  api.query.mockResolvedValueOnce({
    data: { thongTinKyServiceCharge: { isResults: false, message: 'Có nhiều kỳ.' } },
  });
  await expect(getServiceChargePeriod('2026-11')).rejects.toThrow('Có nhiều kỳ.');
});

it('sends master.KyLuong as the legacy KyChamCongId parameter and preserves both output values', async () => {
  const master = {
    id: '9007199254740993',
    kyLuong: '42',
    trangThai: 'FIXING',
  } as ServiceChargeConfig;
  api.mutate.mockResolvedValueOnce({
    data: {
      phanBoServiceCharge: {
        isResults: false,
        message: 'Thiếu công',
        data: { result: -1, msg: 'Thiếu công' },
      },
    },
  });
  const output = await allocateServiceCharge(master);
  expect(output.data).toEqual({ result: -1, msg: 'Thiếu công' });
  const operation = print(api.mutate.mock.lastCall![0].mutation);
  expect(operation).toContain('serviceChargeId: 9007199254740993');
  expect(operation).toContain('kyChamCongId: 42');
  expect(operation).toContain('trangThaiSCDuocTinh: "FIXING"');
  expect(operation).not.toContain('nguoiThucHien');
});

it('loads exactly one master allocation page and rejects invalid pagination', async () => {
  const page = { items: [], page: 2, pageSize: 10, totalCount: 14, tongTienSC: 100.01 };
  api.query.mockResolvedValueOnce({
    data: { danhSachServiceChargeNhanVien: { isResults: true, data: page } },
  });
  await expect(getServiceChargeStaff('21', 2, 10)).resolves.toEqual(page);
  expect(print(api.query.mock.lastCall![0].query)).toContain(
    'serviceChargeId: 21, page: 2, pageSize: 10',
  );
  await expect(getServiceChargeStaff('21', 0)).rejects.toThrow();
});

it('distinguishes an unconfigured period from a failed lookup', async () => {
  api.query.mockResolvedValueOnce({
    data: { thongTinServiceCharge: { isResults: true, data: null } },
  });
  await expect(getServiceChargeConfig('42')).resolves.toBeNull();
  api.query.mockResolvedValueOnce({
    data: { thongTinServiceCharge: { isResults: false, message: 'Có nhiều cấu hình.' } },
  });
  await expect(getServiceChargeConfig('42')).rejects.toThrow('Có nhiều cấu hình.');
});

it('loads uncached data with exact payroll bigint and cancellation', async () => {
  const signal = new AbortController().signal;
  api.query.mockResolvedValueOnce({
    data: { thongTinServiceCharge: { isResults: true, data: { id: '1' } } },
  });
  await getServiceChargeConfig('9007199254740993', signal);
  const options = api.query.mock.lastCall![0];
  expect(print(options.query)).toContain('kyLuong: 9007199254740993');
  expect(options.fetchPolicy).toBe('no-cache');
  expect(options.context.fetchOptions.signal).toBe(signal);
});

it('creates and updates nullable decimal funds without losing bigint IDs', async () => {
  api.mutate.mockResolvedValueOnce({
    data: { createServiceCharge: { isResults: true, data: { id: '1' } } },
  });
  await saveServiceChargeConfig(null, { kyLuong: '42', quyScThangTruoc: null, quyScThang: 123.45 });
  let document = print(api.mutate.mock.lastCall![0].mutation);
  expect(document).toContain('createServiceCharge');
  expect(document).toContain('quyScThangTruoc: null');
  expect(document).toContain('quyScThang: 123.45');
  api.mutate.mockResolvedValueOnce({
    data: { updateServiceCharge: { isResults: true, data: { id: '9007199254740993' } } },
  });
  await saveServiceChargeConfig('9007199254740993', {
    kyLuong: '42',
    quyScThangTruoc: -123.45,
    quyScThang: 0,
  });
  document = print(api.mutate.mock.lastCall![0].mutation);
  expect(document).toContain('updateServiceCharge');
  expect(document).toContain('id: 9007199254740993');
  expect(document).toContain('quyScThangTruoc: -123.45');
});

it('rejects overflow, excess precision and non-finite money before sending', async () => {
  for (const value of [10000000000, -10000000000, 1.001, NaN, Infinity])
    await expect(
      saveServiceChargeConfig(null, { kyLuong: '42', quyScThangTruoc: null, quyScThang: value }),
    ).rejects.toThrow();
  expect(api.mutate).not.toHaveBeenCalled();
});

it('propagates backend locked-state errors to the form', async () => {
  api.mutate.mockResolvedValueOnce({
    data: { updateServiceCharge: { isResults: false, message: 'Cấu hình đã hoàn tất.' } },
  });
  await expect(
    saveServiceChargeConfig('1', { kyLuong: '42', quyScThangTruoc: null, quyScThang: null }),
  ).rejects.toThrow('Cấu hình đã hoàn tất.');
});
