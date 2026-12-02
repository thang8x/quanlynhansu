import { print } from 'graphql';
import { beforeEach, expect, it, vi } from 'vitest';
import { getAttendanceDayDetails } from '@/modules/attendance-reconciliation/phase-one.service';
import { getDailyAttendanceDetail, listDailyAttendance } from './daily-attendance.service';

const { query } = vi.hoisted(() => ({ query: vi.fn() }));
vi.mock('@/services/graphql/apollo', () => ({ apolloClient: { query } }));

const periodId = '9007199254740993';
const filter = {
  periodId: '42',
  fromDate: '2026-11-01',
  toDate: '2026-11-14',
  department: '01',
  status: 'NORMAL',
};
const item = { id: '9007199254740995', maNhanVien: '000001', soPhutLamViec: 0, soPhutTangCa: null };
const page = { pageIndex: 2, pageSize: 20, totalRecords: 21, totalPages: 2, items: [item] };

beforeEach(() => query.mockReset());

it('queries the saved daily table with server pagination and preserves exact IDs and nullable fields', async () => {
  query.mockResolvedValue({ data: { danhSachChamCongNgay: { isResults: true, data: page } } });
  const controller = new AbortController();
  await expect(listDailyAttendance(filter, 2, 20, controller.signal)).resolves.toEqual(page);
  const request = query.mock.lastCall![0];
  const document = print(request.query);
  expect(document).toContain('($input: ChamCongNgayFilterInput!)');
  expect(document).toContain('danhSachChamCongNgay(input: $input)');
  for (const field of [
    'ho',
    'tenDem',
    'tenBoPhan',
    'tenChucVu',
    'bangPhanCaId',
    'toanCa',
    'maLoaiNghiPhep',
    'tenCa',
    'kyHieuCa',
    'loaiHinhLamViec',
    'gioBatDau',
    'gioKetThuc',
    'soLanQuet',
    'locked',
  ]) {
    expect(document).toMatch(new RegExp('\\b' + field + '\\b'));
  }
  expect(request.variables).toEqual({
    input: {
      kyChamCongId: 42,
      maBoPhan: '01',
      tuNgay: '2026-11-01',
      denNgay: '2026-11-14',
      trangThaiCong: 'NORMAL',
      pageIndex: 2,
      pageSize: 20,
    },
  });
  expect(request.context.fetchOptions.signal).toBe(controller.signal);
});

it('supports an unfiltered listing and does not round Long period IDs', async () => {
  query.mockResolvedValue({ data: { danhSachChamCongNgay: { isResults: true, data: page } } });
  await listDailyAttendance(
    { periodId: '', fromDate: '', toDate: '', department: '', status: '' },
    1,
    100,
  );
  expect(query.mock.lastCall![0].variables).toEqual({
    input: {
      kyChamCongId: null,
      tuNgay: null,
      denNgay: null,
      maBoPhan: null,
      trangThaiCong: null,
      pageIndex: 1,
      pageSize: 100,
    },
  });
  await listDailyAttendance({ ...filter, periodId }, 2, 20);
  expect(print(query.mock.lastCall![0].query)).toContain('kyChamCongId: 9007199254740993');
});

it('looks up details by the saved daily row ID and propagates business errors', async () => {
  query.mockResolvedValueOnce({
    data: { chiTietBangChamCongNgay: { isResults: true, data: item } },
  });
  await expect(getDailyAttendanceDetail(item.id)).resolves.toEqual(item);
  expect(print(query.mock.lastCall![0].query)).toContain(
    'chiTietBangChamCongNgay(id: 9007199254740995)',
  );
  query.mockResolvedValueOnce({
    data: {
      chiTietBangChamCongNgay: {
        isResults: false,
        message: 'BANG_CHAM_CONG_NGAY_NOT_FOUND',
        data: null,
      },
    },
  });
  await expect(getDailyAttendanceDetail(item.id)).rejects.toThrow('BANG_CHAM_CONG_NGAY_NOT_FOUND');
});

it('continues to read all assignment rows in the reconciliation drawer', async () => {
  const next = { ...item, id: '9007199254740997' };
  query.mockResolvedValueOnce({
    data: { danhSachBangChamCongNgay: { isResults: true, data: { ...page, pageIndex: 1 } } },
  });
  query.mockResolvedValueOnce({
    data: { danhSachBangChamCongNgay: { isResults: true, data: { ...page, items: [next] } } },
  });
  await expect(
    getAttendanceDayDetails(periodId, { maNhanVien: '000001', ngayChamCong: '2026-11-12' }),
  ).resolves.toEqual([item, next]);
  expect(query.mock.calls.map(([request]) => request.variables.pageIndex)).toEqual([1, 2]);
});
