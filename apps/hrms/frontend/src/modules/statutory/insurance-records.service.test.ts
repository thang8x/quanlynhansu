import { print } from 'graphql';
import { beforeEach, expect, it, vi } from 'vitest';
import { declarationForm, declarationPayload, validateDeclaration } from './insurance-records';

const { query, mutate } = vi.hoisted(() => ({ query: vi.fn(), mutate: vi.fn() }));
vi.mock('@/services/graphql/apollo', () => ({ apolloClient: { query, mutate } }));
vi.mock('@/services/api/report-download', () => ({ downloadReportFile: vi.fn() }));
import {
  allInsuranceRecords,
  deleteInsuranceRecord,
  findInsuranceRecord,
  issueInsuranceBook,
  saveDeclaration,
} from './insurance-records.service';

beforeEach(() => {
  query.mockReset();
  mutate.mockReset();
});

it('requires ten digits only for an existing book and clears the hidden number on a new declaration', () => {
  const form = declarationForm();
  form.soSoBHXH = '0012345678';
  expect(declarationPayload(form).soSoBHXH).toBeNull();
  form.dangKyLanDau = false;
  form.ngayLapToKhai = '2026-02-30';
  expect(validateDeclaration(form)).toEqual({ ngayLapToKhai: 'Ngày không hợp lệ.' });
  expect(declarationPayload(form).soSoBHXH).toBe('0012345678');
  form.soSoBHXH = '123';
  expect(validateDeclaration(form).soSoBHXH).toBeDefined();
});

it('can scan beyond the initial page for global filters and direct edit links', async () => {
  query.mockImplementation(async ({ variables: { pageIndex } }) => ({
    data: {
      danhSachHoSoBHXH: {
        isResults: true,
        data: {
          pageIndex,
          pageSize: 200,
          totalRecords: 201,
          items: [{ maNV: pageIndex === 1 ? 'NV0001' : 'NV0201' }],
        },
      },
    },
  }));
  const signal = new AbortController().signal;
  await expect(allInsuranceRecords(signal)).resolves.toEqual([
    { maNV: 'NV0001' },
    { maNV: 'NV0201' },
  ]);
  await expect(findInsuranceRecord('NV0201', 0, signal)).resolves.toEqual({ maNV: 'NV0201' });
});

it('sends the employee code for delete, uses LocalDate for issue and treats false data as a failure', async () => {
  mutate.mockResolvedValueOnce({ data: { xoaHoSoBHXH: { isResults: true, data: false } } });
  await expect(deleteInsuranceRecord('NV0001')).rejects.toThrow('Không thể xóa hồ sơ BHXH.');
  expect(mutate.mock.calls[0][0].variables).toEqual({ maNV: 'NV0001' });
  expect(print(mutate.mock.calls[0][0].mutation)).toContain('xoaHoSoBHXH(maNV: $maNV)');

  mutate.mockResolvedValueOnce({ data: { capSoBHXH: { isResults: true, data: true } } });
  await issueInsuranceBook('NV0001', '2026-11-06');
  expect(mutate.mock.calls[1][0].variables).toEqual({ maNV: 'NV0001', ngayCapSo: '2026-11-06' });
  expect(print(mutate.mock.calls[1][0].mutation)).toContain('$ngayCapSo: LocalDate!');
});

it('selects the update mutation and surfaces a duplicate employee on create', async () => {
  const input = declarationPayload(declarationForm());
  mutate.mockResolvedValueOnce({ data: { capNhatToKhaiBHXH: { isResults: true, data: true } } });
  await saveDeclaration('NV0001', input, true);
  expect(print(mutate.mock.calls[0][0].mutation)).toContain('capNhatToKhaiBHXH');
  mutate.mockResolvedValueOnce({
    data: { lapToKhaiBHXH: { isResults: false, message: 'BHXH_HO_SO_ALREADY_EXISTS' } },
  });
  await expect(saveDeclaration('NV0001', input, false)).rejects.toThrow(
    'Nhân viên đã có hồ sơ BHXH.',
  );
});
