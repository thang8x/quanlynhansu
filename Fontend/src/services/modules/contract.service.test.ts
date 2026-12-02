import { beforeEach, describe, expect, it, vi } from 'vitest';
const { query, mutate } = vi.hoisted(() => ({ query: vi.fn(), mutate: vi.fn() }));
vi.mock('@/services/graphql/apollo', () => ({ apolloClient: { query, mutate } }));
import { contractService } from './contract.service';
import {
  ALLOWANCE_CATALOG,
  CONTRACT_DETAIL,
  CHECK_EMPLOYEE_INSURANCE,
} from '@/graphql/queries/contracts';
import {
  buildCreateContractInput,
  buildUpdateContractInput,
  emptyContractForm,
} from '@/utils/contract-api';

describe('contract insurance check', () => {
  beforeEach(() => vi.clearAllMocks());
  it.each([true, false])('returns the explicit boolean %s', async (data) => {
    query.mockResolvedValue({ data: { kiemTraHoSoBHXH: { isResults: true, data } } });
    expect(await contractService.hasInsuranceRecord(' NV0001 ')).toBe(data);
    expect(query).toHaveBeenCalledWith({
      query: CHECK_EMPLOYEE_INSURANCE,
      variables: { maNV: 'NV0001' },
      fetchPolicy: 'no-cache',
      errorPolicy: 'none',
    });
  });
  it.each([
    { isResults: false, data: false, message: 'Check failed' },
    { isResults: true, data: null },
    { isResults: true, data: 'false' },
  ])(
    'rejects unsuccessful or invalid responses instead of treating them as missing insurance',
    async (result) => {
      query.mockResolvedValue({ data: { kiemTraHoSoBHXH: result } });
      await expect(contractService.hasInsuranceRecord('NV0001')).rejects.toThrow();
    },
  );
  it('propagates transport errors', async () => {
    query.mockRejectedValue(new Error('Offline'));
    await expect(contractService.hasInsuranceRecord('NV0001')).rejects.toThrow('Offline');
  });
});

describe('contract end date mutation payload', () => {
  it('explicitly clears the end date for indefinite contracts on create and update', () => {
    const form = { ...emptyContractForm(), maLoaiHopDong: '07003', ngayKetThuc: '2027-01-01' };
    expect(buildCreateContractInput(form).ngayKetThuc).toBeNull();
    expect(buildUpdateContractInput({ ...form, id: 'HD1' }).ngayKetThuc).toBeNull();
  });
  it('keeps the manually supplied end date for code 07004', () => {
    const form = { ...emptyContractForm(), maLoaiHopDong: '07004', ngayKetThuc: '2028-04-15' };
    expect(buildCreateContractInput(form).ngayKetThuc).toBe('2028-04-15');
    expect(buildUpdateContractInput({ ...form, id: 'HD1' }).ngayKetThuc).toBe('2028-04-15');
  });
});

describe('contract sidebar allowance names', () => {
  beforeEach(() => {
    query.mockReset();
  });
  const detail = () => ({
    ...emptyContractForm(),
    id: 'HD1',
    phuCaps: [
      { maPhuCap: 'PC01', tenPhuCap: null, soTien: 500000, mucTinh: 500000 },
      { maPhuCap: 'PC02', tenPhuCap: '  ', soTien: 200000, isActive: false },
      { maPhuCap: 'PC03', tenPhuCap: 'Saved allowance name', soTien: 100000 },
      { maPhuCap: 'LEGACY', soTien: 50000 },
    ],
  });
  const mockDetail = (data = detail()) =>
    query.mockResolvedValueOnce({ data: { thongTinHopDong: data } });
  it('fills missing and blank names by code without changing amounts or overwriting saved names', async () => {
    const original = detail();
    mockDetail(original);
    query.mockResolvedValueOnce({
      data: {
        danhSachDanhMucPhuCap: {
          isResults: true,
          data: [
            { maPhuCap: 'PC02', tenPhuCap: 'Transport allowance' },
            { maPhuCap: 'PC01', tenPhuCap: 'Meal allowance' },
            { maPhuCap: 'PC03', tenPhuCap: 'Renamed allowance' },
          ],
        },
      },
    });
    const result = await contractService.getById('HD1');
    expect(query.mock.calls[0][0]).toMatchObject({
      query: CONTRACT_DETAIL,
      variables: { id: 'HD1' },
    });
    expect(query.mock.calls[1][0]).toMatchObject({ query: ALLOWANCE_CATALOG });
    expect(result.phuCaps).toEqual([
      { ...original.phuCaps[0], tenPhuCap: 'Meal allowance' },
      { ...original.phuCaps[1], tenPhuCap: 'Transport allowance' },
      original.phuCaps[2],
      { ...original.phuCaps[3], tenPhuCap: undefined },
    ]);
    expect(original.phuCaps[0].tenPhuCap).toBeNull();
  });
  it.each([
    { phuCaps: [] },
    { phuCaps: [{ maPhuCap: 'PC01', tenPhuCap: 'Existing name', soTien: 1 }] },
  ])(
    'does not load an extra catalog when all names are present or there are no allowances',
    async ({ phuCaps }) => {
      query.mockResolvedValueOnce({
        data: { thongTinHopDong: { ...emptyContractForm(), id: 'HD1', phuCaps } },
      });
      await contractService.getById('HD1');
      expect(query).toHaveBeenCalledTimes(1);
    },
  );
  it('keeps contract details available when the catalog request fails', async () => {
    const original = detail();
    mockDetail(original);
    query.mockRejectedValueOnce(new Error('Catalog unavailable'));
    expect(await contractService.getById('HD1')).toEqual(original);
  });
  it('keeps contract details available when the catalog API reports failure', async () => {
    const original = detail();
    mockDetail(original);
    query.mockResolvedValueOnce({
      data: { danhSachDanhMucPhuCap: { isResults: false, message: 'Denied' } },
    });
    expect(await contractService.getById('HD1')).toEqual(original);
  });
  it('does not mask a failure to load the contract itself', async () => {
    query.mockRejectedValueOnce(new Error('Contract unavailable'));
    await expect(contractService.getById('HD1')).rejects.toThrow('Contract unavailable');
    expect(query).toHaveBeenCalledTimes(1);
  });
});

describe('contract workspace read APIs', () => {
  beforeEach(() => {
    query.mockReset();
  });
  it('fetches a server-paged employee list', async () => {
    const data = { pageIndex: 2, pageSize: 10, totalRecords: 25, totalPages: 3, items: [] };
    query.mockResolvedValue({ data: { danhSachNhanVienHopDong: data } });
    expect(
      await contractService.getEmployees({ pageIndex: 2, pageSize: 10, keyword: 'An' }),
    ).toEqual(data);
    expect(query).toHaveBeenCalledWith(
      expect.objectContaining({
        variables: { input: { pageIndex: 2, pageSize: 10, keyword: 'An' } },
        fetchPolicy: 'no-cache',
      }),
    );
  });
  it('fetches only one selected employee history page', async () => {
    query.mockResolvedValue({ data: { hopDongTheoNhanVien: { items: [], totalRecords: 4 } } });
    await contractService.getEmployeeContracts('000001', 2, 10);
    expect(query).toHaveBeenCalledWith(
      expect.objectContaining({ variables: { maNhanVien: '000001', pageIndex: 2, pageSize: 10 } }),
    );
  });
  it('fetches aggregate statistics without downloading contract lists', async () => {
    const data = { tongNhanVien: 10, tongHopDong: 25, dangHieuLuc: 9, sapHetHan: 2 };
    query.mockResolvedValue({ data: { thongKeHopDong: data } });
    expect(await contractService.getStatistics()).toEqual(data);
    expect(query).toHaveBeenCalledOnce();
  });
});

describe('contract workspace endpoint compatibility', () => {
  beforeEach(() => {
    query.mockReset();
  });
  it.each([
    ['danhSachNhanVienHopDong', () => contractService.getEmployees({ pageIndex: 1, pageSize: 10 })],
    ['thongKeHopDong', () => contractService.getStatistics()],
    ['hopDongTheoNhanVien', () => contractService.getEmployeeContracts('000001')],
  ] as const)('explains when running backend is missing %s', async (field, action) => {
    query.mockRejectedValue({
      graphQLErrors: [
        { message: 'The field `' + field + '` does not exist on the type `RootQueries`.' },
      ],
    });
    await expect(action()).rejects.toThrow('HOPDONG_API_UNAVAILABLE');
  });
  it('preserves authentication and connection errors', async () => {
    const failure = {
      graphQLErrors: [
        { message: 'Not authorized', extensions: { code: 'AUTH_NOT_AUTHENTICATED' } },
      ],
    };
    query.mockRejectedValue(failure);
    await expect(contractService.getStatistics()).rejects.toBe(failure);
    const offline = new Error('Failed to fetch');
    query.mockRejectedValue(offline);
    await expect(contractService.getStatistics()).rejects.toBe(offline);
  });
  it('handles GraphQL validation errors in HTTP 400 responses', async () => {
    query.mockRejectedValue({
      networkError: {
        result: {
          errors: [{ message: 'Cannot query field "thongKeHopDong" on type "RootQueries".' }],
        },
      },
    });
    await expect(contractService.getStatistics()).rejects.toThrow('HOPDONG_API_UNAVAILABLE');
  });
  it('trims employee codes from SQL char columns before requesting history', async () => {
    query.mockResolvedValue({ data: { hopDongTheoNhanVien: { items: [], totalRecords: 0 } } });
    await contractService.getEmployeeContracts('000001  ', 2, 20);
    expect(query).toHaveBeenCalledWith(
      expect.objectContaining({ variables: { maNhanVien: '000001', pageIndex: 2, pageSize: 20 } }),
    );
  });
});

describe('contract dashboard API integration', () => {
  beforeEach(() => {
    query.mockReset();
  });
  it('loads distributions and action counters from the statistics API', async () => {
    const data = {
      tongNhanVien: 100,
      tongHopDong: 101,
      dangHieuLuc: 0,
      sapHetHan: 0,
      choKy: 2,
      nhanVienNhieuHopDongHieuLuc: 0,
      theoLoaiHopDong: [{ ma: '07001', ten: 'Thử việc', soLuong: 101, dangHieuLuc: 0, choKy: 2 }],
      theoBoPhan: [],
      ngayThongKe: '2026-11-28',
    };
    query.mockResolvedValue({ data: { thongKeHopDong: data } });
    await expect(contractService.getDashboardStatistics()).resolves.toEqual(data);
    expect(query.mock.calls[0][0].query.loc.source.body).toContain('theoLoaiHopDong');
    expect(query.mock.calls[0][0].query.loc.source.body).toContain('theoBoPhan');
  });
  it('explains when the running backend has not added dashboard statistics fields', async () => {
    query.mockRejectedValue({
      graphQLErrors: [
        { message: 'The field `theoLoaiHopDong` does not exist on the type `HopDongStatistics`.' },
      ],
    });
    await expect(contractService.getDashboardStatistics()).rejects.toThrow(
      'HOPDONG_API_UNAVAILABLE',
    );
  });
});
