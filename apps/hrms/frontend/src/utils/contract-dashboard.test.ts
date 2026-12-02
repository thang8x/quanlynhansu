import { describe, expect, it } from 'vitest';
import {
  buildContractDashboard,
  contractDashboardToday,
  contractExpiryFilter,
} from './contract-dashboard';
import type { ContractDto } from '@/types/contract-api';
const today = '2026-11-28';
const row = (id: string, patch: Partial<ContractDto> = {}) =>
  ({
    id,
    maNhanVien: 'NV01 ',
    trangThaiHopDong: 'ACTIVE',
    ngayBatDau: '2026-01-01',
    ngayKyHopDong: '2025-12-01',
    ngayKetThuc: '2026-12-28',
    maLoaiHopDong: 'L1 ',
    tenLoaiHopDong: 'Có thời hạn',
    maBoPhan: '01 ',
    tenBoPhan: 'Nhân sự',
    ...patch,
  }) as ContractDto;
describe('frontend contract dashboard calculations', () => {
  it('counts unique employees and all history, preserves groups with missing codes', () => {
    const result = buildContractDashboard(
      [
        row('1'),
        row('2'),
        row('3', {
          maNhanVien: 'NV02',
          trangThaiHopDong: 'PENDING',
          maLoaiHopDong: '',
          maBoPhan: null,
        }),
        row('4', { maNhanVien: ' ', trangThaiHopDong: 'DRAFT' }),
      ],
      today,
    );
    expect(result.statistics).toMatchObject({
      tongNhanVien: 2,
      tongHopDong: 4,
      dangHieuLuc: 2,
      sapHetHan: 2,
      choKy: 1,
      nhanVienNhieuHopDongHieuLuc: 1,
      ngayThongKe: today,
    });
    for (const groups of [result.statistics.theoLoaiHopDong, result.statistics.theoBoPhan]) {
      expect(groups.reduce((sum, group) => sum + group.soLuong, 0)).toBe(4);
      expect(groups.find((group) => group.ma === '__NONE')).toMatchObject({ soLuong: 1, choKy: 1 });
    }
  });
  it('uses status AND inclusive effective dates; an open-ended contract is effective but not expiring', () => {
    const result = buildContractDashboard(
      [
        row('today', { ngayBatDau: today, ngayKetThuc: today }),
        row('day30'),
        row('day31', { ngayKetThuc: '2026-12-29' }),
        row('open', { ngayKetThuc: null }),
        row('future', { ngayBatDau: '2026-11-29' }),
        row('expired', { ngayKetThuc: '2026-11-27' }),
        row('signed', { trangThaiHopDong: 'SIGNED' }),
        row('invalid-start', { ngayBatDau: 'invalid' }),
        row('invalid-end', { ngayKetThuc: 'invalid' }),
      ],
      today,
    );
    expect(result.statistics.dangHieuLuc).toBe(4);
    expect(result.expiring.map((row) => [row.id, row.soNgayConLai])).toEqual([
      ['today', 0],
      ['day30', 30],
    ]);
  });
  it('orders pending signatures oldest first, unknown dates last; does not mutate API rows', () => {
    const rows = [
      row('B', { trangThaiHopDong: 'PENDING', ngayKyHopDong: '2026-02-01' }),
      row('C', { trangThaiHopDong: 'PENDING', ngayKyHopDong: '' }),
      row('A', { trangThaiHopDong: 'PENDING', ngayKyHopDong: '2026-01-01' }),
      row('D'),
    ];
    const original = JSON.stringify(rows);
    expect(buildContractDashboard(rows, today).pending.map((row) => row.id)).toEqual([
      'A',
      'B',
      'C',
    ]);
    expect(JSON.stringify(rows)).toBe(original);
  });
  it('uses Vietnam calendar day and existing API date filters across month/year boundaries', () => {
    expect(contractDashboardToday(new Date('2026-11-27T18:00:00Z'))).toBe(today);
    expect(contractExpiryFilter('2026-12-15')).toEqual({
      trangThaiHopDong: 'ACTIVE',
      ngayBatDauDen: '2026-12-15',
      ngayKetThucTu: '2026-12-15',
      ngayKetThucDen: '2027-01-14',
    });
  });
});
