import { print } from 'graphql';
import { expect, it, vi } from 'vitest';
import {
  getOvertimeSource,
  saveOvertimeDraft,
  type OvertimeSource,
} from './reconciliation-overtime.service';
import {
  buildOvertimeDraft,
  checkOvertimeSource,
} from './reconciliation-overtime';
import { hasOvertimeWarning, overtimeNeedsConfirmation } from './reconciliation-overtime-warnings';

const api = vi.hoisted(() => ({ query: vi.fn(), mutate: vi.fn() }));
vi.mock('@/services/graphql/apollo', () => ({ apolloClient: api }));

const row = { bangChamCongNgayId: null, maNhanVien: 'NV001', ngayChamCong: '2026-11-12' };
const periodId = '9007199254740993';
const source: OvertimeSource = {
  chamCongNgayId: 42,
  kyChamCongId: periodId,
  phanCongCaId: 9,
  maNhanVien: row.maNhanVien,
  ngayChamCong: row.ngayChamCong,
  maCa: 'HC',
  maKetQua: 'ATTENDANCE_INCOMPLETE',
  soPhutTangCa: 0,
  soPhutTangCaDuyet: 0,
  soLuotQuet: 1,
  trangThaiChamCong: 'INCOMPLETE',
  thoiGianBatDauCa: '2026-11-12T08:00:00',
  thoiGianKetThucCa: '2026-11-12T17:00:00',
  gioVaoThucTe: '2026-11-12T08:00:00',
  gioRaThucTe: null,
};

it('shows the action for any warning and keeps confirmation for W1, W3 and W4', () => {
  expect(hasOvertimeWarning({ maCanhBao: 'NEW_CODE', maLoi: null })).toBe(true);
  expect(hasOvertimeWarning({ maCanhBao: null, maLoi: 'W12' })).toBe(true);
  expect(hasOvertimeWarning({ maCanhBao: '  ', maLoi: 'E6' })).toBe(false);
  expect(overtimeNeedsConfirmation(['W1'])).toBe(true);
  expect(overtimeNeedsConfirmation(['W3'])).toBe(true);
  expect(overtimeNeedsConfirmation(['W4'])).toBe(true);
  expect(overtimeNeedsConfirmation(['NEW_CODE'])).toBe(false);
});

it('loads an overtime source by period, employee and work date when there is no daily record ID', async () => {
  api.query.mockResolvedValueOnce({
    data: { nguonBoSungTangCa: { isResults: true, data: source } },
  });
  expect(await getOvertimeSource(row, periodId)).toEqual(source);
  const request = api.query.mock.lastCall![0];
  expect(print(request.query)).toContain('chamCongNgayId: null');
  expect(print(request.query)).toContain('kyChamCongId: 9007199254740993');
  expect(request.variables).toEqual({ maNhanVien: 'NV001', ngayChamCong: '2026-11-12' });
  expect(() => checkOvertimeSource(source, row, periodId)).not.toThrow();
  expect(() => checkOvertimeSource({ ...source, maNhanVien: 'NV002' }, row, periodId)).toThrow(
    'Nguồn tăng ca không khớp',
  );
});

it('passes the supplied times to the backend even if they overlap the shift or end before the start', async () => {
  const input = buildOvertimeDraft(source, '2026-11-12T10:30', '2026-11-12T09:45', '');
  api.mutate.mockResolvedValueOnce({
    data: {
      taoNhapTangCaThongThuong: { isResults: false, message: 'INVALID_TIME_RANGE', data: null },
    },
  });
  await expect(
    saveOvertimeDraft({ ...input, requestKey: 'bc830ea2-ea6f-4b69-8c28-7998cca39d68' }),
  ).rejects.toThrow('INVALID_TIME_RANGE');
  expect(api.mutate.mock.lastCall![0].variables).toMatchObject({
    tuNgay: '2026-11-12T10:30:00',
    denNgay: '2026-11-12T09:45:00',
  });
  expect(() => buildOvertimeDraft(source, '', '2026-11-12T09:45', '')).toThrow('Nhập đầy đủ');
});
