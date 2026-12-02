import { beforeEach, describe, expect, it, vi } from 'vitest';
const { query, mutate } = vi.hoisted(() => ({ query: vi.fn(), mutate: vi.fn() }));
vi.mock('@/services/graphql/apollo', () => ({ apolloClient: { query, mutate } }));
import { employeeService } from './employee.service';
import { mapEmployeeDetailToForm } from '@/types/employee.type';
import {
  employeeMonth,
  emptyEmployeeHistory,
  mapEmployeeHistoryToInput,
  type EmployeeHistory,
} from '@/types/employee-history';
import {
  EMPLOYEE_DETAIL,
  EMPLOYEE_EXPERIENCE,
  EMPLOYEE_RELATIONS,
  EMPLOYEE_TRAINING,
} from '@/graphql/employee/employee.documents';

const fixture = (): EmployeeHistory => ({
  kinhNghiem: [
    {
      id: 1,
      maNhanVien: 'NV1',
      boPhan: ' Kế toán ',
      chucVu: null,
      loaiHinhLamViec: '3',
      tenCongTy: ' Công ty A ',
      thangNamBatDau: '2020-01',
      thangNamKetThuc: null,
      tinhThanhPho: '  ',
    },
  ],
  quanHe: [
    {
      id: 2,
      maNhanVien: 'NV1',
      hoTen: ' Nguyễn Thị A ',
      loaiQuanHe: 'M',
      sinhNam: 1960,
      nguoiPhuThuoc: true,
      daMat: false,
      tuoi: 66,
    },
  ],
  quaTrinhDaoTao: [
    {
      id: 3,
      maNhanVien: 'NV1',
      mucDaoTao: 'N',
      truongDaoTao: ' Trường A ',
      noiDungDaoTao: null,
      chungChi: ' ',
      thangNamHoanThanh: '2022-09',
    },
  ],
});
const response = () => ({
  thongTinNhanVien: { isResults: true, data: { maNhanVien: 'NV1' } },
  danhSachNhanVienKinhNghiem: { isResults: true, data: fixture().kinhNghiem },
  danhSachNhanVienQuanHe: { isResults: true, data: fixture().quanHe },
  danhSachNhanVienQuaTrinhDaoTao: { isResults: true, data: fixture().quaTrinhDaoTao },
});

describe('employee history API integration', () => {
  beforeEach(() => {
    query.mockReset();
    mutate.mockReset();
  });

  it('fetches all three lists immediately and refreshes them on every profile open', async () => {
    query.mockResolvedValue({ data: response() });
    const result = await employeeService.getEmployeeProfile('NV1');
    expect(result).toEqual({ detail: { maNhanVien: 'NV1' }, history: fixture() });
    for (const document of [
      EMPLOYEE_DETAIL,
      EMPLOYEE_EXPERIENCE,
      EMPLOYEE_RELATIONS,
      EMPLOYEE_TRAINING,
    ])
      expect(query).toHaveBeenCalledWith(
        expect.objectContaining({
          query: document,
          variables: { maNhanVien: 'NV1' },
          fetchPolicy: 'no-cache',
        }),
      );
    await employeeService.getEmployeeProfile('NV2');
    expect(query).toHaveBeenCalledTimes(8);
    expect(query).toHaveBeenLastCalledWith(
      expect.objectContaining({ variables: { maNhanVien: 'NV2' } }),
    );
  });

  it('rejects incomplete loads instead of allowing edit with an empty replacement list', async () => {
    query.mockResolvedValue({
      data: {
        ...response(),
        danhSachNhanVienQuanHe: { isResults: false, message: 'Không tải được quan hệ.' },
      },
    });
    await expect(employeeService.getEmployeeProfile('NV1')).rejects.toThrow(
      'Không tải được quan hệ.',
    );
    expect(mutate).not.toHaveBeenCalled();
  });

  it.each(['create', 'update'] as const)(
    'sends all arrays with correct scalar types and strips response metadata on %s',
    async (method) => {
      mutate.mockResolvedValue({
        data: { [method === 'create' ? 'themNhanVien' : 'suaNhanVien']: { isResults: true } },
      });
      await employeeService[method](mapEmployeeDetailToForm({ maNhanVien: 'NV1' }), fixture());
      const input = mutate.mock.calls[0][0].variables.input;
      expect(input.kinhNghiem).toEqual([
        {
          boPhan: 'Kế toán',
          chucVu: null,
          loaiHinhLamViec: '3',
          tenCongTy: 'Công ty A',
          thangNamBatDau: '2020-01',
          thangNamKetThuc: null,
          tinhThanhPho: null,
        },
      ]);
      expect(input.quanHe).toEqual([
        {
          hoTen: 'Nguyễn Thị A',
          loaiQuanHe: 'M',
          sinhNam: 1960,
          nguoiPhuThuoc: true,
          daMat: false,
        },
      ]);
      expect(input.quaTrinhDaoTao).toEqual([
        {
          mucDaoTao: 'N',
          truongDaoTao: 'Trường A',
          noiDungDaoTao: null,
          chungChi: null,
          thangNamHoanThanh: '2022-09',
        },
      ]);
    },
  );

  it('sends explicit empty arrays after removing all rows', async () => {
    mutate.mockResolvedValue({ data: { suaNhanVien: { isResults: true } } });
    await employeeService.update(
      mapEmployeeDetailToForm({ maNhanVien: 'NV1' }),
      emptyEmployeeHistory(),
    );
    expect(mutate.mock.calls[0][0].variables.input).toMatchObject(emptyEmployeeHistory());
  });

  it('keeps loaded rows when unchanged and sends only the remaining edited rows', async () => {
    const data = fixture();
    data.kinhNghiem[0].tenCongTy = ' Công ty B ';
    data.quanHe = [];
    const input = mapEmployeeHistoryToInput(data);
    expect(input.kinhNghiem[0].tenCongTy).toBe('Công ty B');
    expect(input.quanHe).toEqual([]);
    expect(input.quaTrinhDaoTao[0].mucDaoTao).toBe('N');
    expect(data.kinhNghiem[0].id).toBe(1);
  });

  it.each(['M', 'B', 'C', 'O'])('preserves relationship code %s', (code) => {
    const data = fixture();
    data.quanHe[0].loaiQuanHe = code;
    expect(mapEmployeeHistoryToInput(data).quanHe[0].loaiQuanHe).toBe(code);
  });
  it.each(['C', 'N', 'L'])('preserves training code %s', (code) => {
    const data = fixture();
    data.quaTrinhDaoTao[0].mucDaoTao = code;
    expect(mapEmployeeHistoryToInput(data).quaTrinhDaoTao[0].mucDaoTao).toBe(code);
  });
  it.each(['1', '2', '3'])('preserves work type as String %s', (code) => {
    const data = fixture();
    data.kinhNghiem[0].loaiHinhLamViec = code;
    expect(mapEmployeeHistoryToInput(data).kinhNghiem[0].loaiHinhLamViec).toBe(code);
  });

  it('rejects invalid month ranges, birth years and missing required row fields', () => {
    const data = fixture();
    data.kinhNghiem[0].thangNamKetThuc = '2019-12';
    expect(() => mapEmployeeHistoryToInput(data)).toThrow('Tháng kết thúc');
    data.kinhNghiem[0].thangNamKetThuc = null;
    data.quanHe[0].sinhNam = 0;
    expect(() => mapEmployeeHistoryToInput(data)).toThrow('Năm sinh');
    data.quanHe[0].sinhNam = null;
    data.quanHe[0].hoTen = ' ';
    expect(() => mapEmployeeHistoryToInput(data)).toThrow('họ tên');
  });
  it.each(['2020-00', '2020-13', 'bad', '0000-01', '2020-01bad'])('rejects invalid month %s', (value) => {
    expect(() => employeeMonth(value)).toThrow('Tháng năm');
  });
  it('normalizes API month strings without timezone conversions', () => {
    expect(employeeMonth('09/2020')).toBe('2020-09');
    expect(employeeMonth('2020-09-01T00:00:00+07:00')).toBe('2020-09');
    expect(employeeMonth(null)).toBeNull();
    expect(employeeMonth('  ')).toBeNull();
  });
});
