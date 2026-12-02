import { describe, expect, it } from 'vitest';
import type { EmployeeContract } from '@/types/contract-api';
import { emptyContractForm } from './contract-api';
import { selectEmployeeContract } from './employee-contract';

const today = new Date(2026, 10, 7, 12);
const contract = (changes: Partial<EmployeeContract> = {}): EmployeeContract => ({
  ...emptyContractForm(),
  id: 'HD1',
  maNhanVien: 'NV1',
  ngayKyHopDong: '2026-01-01',
  ngayBatDau: '2026-01-01',
  ngayKetThuc: '2026-11-22',
  trangThaiHopDong: '4',
  ...changes,
});

describe('employee contract selection', () => {
  it.each([
    ['2026-12-08', 31, false, false],
    ['2026-12-07', 30, true, false],
    ['2026-11-23', 16, true, false],
    ['2026-11-22', 15, true, true],
    ['2026-11-07T00:00:00Z', 0, true, true],
  ])('evaluates the warning and renewal thresholds for %s', (end, daysLeft, expiring, canRenew) => {
    expect(selectEmployeeContract([contract({ ngayKetThuc: end })], today)).toMatchObject({
      daysLeft,
      active: true,
      expired: false,
      expiring,
      canRenew,
    });
  });

  it('prioritizes the newest active contract over older and expired records', () => {
    const older = contract({ id: 'old', ngayBatDau: '2025-01-01' });
    const active = contract();
    const expired = contract({ id: 'expired', ngayKetThuc: '2026-11-06' });
    expect(selectEmployeeContract([expired, older, active], today)?.contract).toEqual(active);
  });

  it('allows renewal once the only contract has expired', () => {
    const expired = contract({ ngayKetThuc: '2026-11-06', trangThaiHopDong: '5' });
    expect(selectEmployeeContract([expired], today)).toMatchObject({
      active: false,
      expired: true,
      expiring: false,
      canRenew: true,
    });
  });

  it('keeps the active contract visible and suppresses renewal when a successor is signed', () => {
    const active = contract();
    const successor = contract({
      id: 'HD2',
      ngayBatDau: '2026-11-23',
      ngayKetThuc: '2027-11-22',
      trangThaiHopDong: '3',
    });
    expect(selectEmployeeContract([successor, active], today)).toMatchObject({
      contract: active,
      canRenew: false,
    });
    expect(selectEmployeeContract([successor, active], new Date(2026, 10, 23))?.contract).toEqual(
      successor,
    );
  });

  it('does not count a cancelled successor as an effective contract', () => {
    const expired = contract({ ngayKetThuc: '2026-11-06' });
    const cancelled = contract({
      id: 'cancelled',
      ngayBatDau: '2026-11-07',
      ngayKetThuc: '2027-11-06',
      trangThaiHopDong: '7',
    });
    expect(selectEmployeeContract([cancelled, expired], today)).toMatchObject({
      contract: expired,
      canRenew: true,
    });
  });

  it('handles empty history and contracts with no end date', () => {
    expect(selectEmployeeContract([], today)).toBeUndefined();
    expect(selectEmployeeContract([contract({ ngayKetThuc: null })], today)).toMatchObject({
      active: true,
      expiring: false,
      canRenew: false,
    });
  });
});
