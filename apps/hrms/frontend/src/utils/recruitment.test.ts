import { describe, expect, it } from 'vitest';
import { emptyRecruitment, recruitmentTimeline, validateRecruitment } from './recruitment';
import type { RecruitmentRecord, RecruitmentStatus } from '@/types/recruitment';
const record = (trangThai: RecruitmentStatus, dates = {}) =>
  ({
    ...emptyRecruitment(),
    id: '1',
    hoTen: 'Nguyễn An',
    tenBoPhanDuKien: '',
    tenChucVuDuKien: '',
    tiepNhan: false,
    trangThai,
    ...dates,
  }) as RecruitmentRecord;
describe('recruitment progress', () => {
  it('shows the current and future steps for a new record', () => {
    expect(
      recruitmentTimeline()
        .filter((x) => x.current)
        .map((x) => x.status),
    ).toEqual(['1']);
    expect(recruitmentTimeline().filter((x) => x.complete)).toEqual([]);
  });
  it('does not show rejection outcomes as sequential successful steps', () => {
    expect(recruitmentTimeline(record('3')).map((x) => x.status)).toEqual(['1', '3']);
    expect(recruitmentTimeline(record('4')).map((x) => x.status)).toEqual(['1', '4']);
    expect(
      recruitmentTimeline(record('4', { ngayTiepNhan: '2026-10-01' })).map((x) => x.status),
    ).toEqual(['1', '2', '4']);
  });
  it('keeps dossier reception, acceptance and start dates separate', () => {
    const steps = recruitmentTimeline(
      record('5', {
        ngayTiepNhanHoSo: '2026-09-01',
        ngayTiepNhan: '2026-09-02',
        ngayBatDauLamViec: '2026-09-03',
      }),
    );
    expect(steps.slice(0, 3).map((x) => x.date)).toEqual([
      '2026-09-01',
      '2026-09-02',
      '2026-09-03',
    ]);
    expect(steps[2].current).toBe(true);
    expect(steps[3].complete).toBe(false);
  });
  it('does not invent the employee creation date from updatedAt', () => {
    expect(recruitmentTimeline(record('6', { updatedAt: '2026-10-01' }))[3]).toMatchObject({
      date: null,
      current: true,
    });
  });
});
describe('recruitment schema validation', () => {
  it('accepts missing optional dates while rejecting oversized identity and notes', () => {
    const errors = validateRecruitment({
      ...emptyRecruitment(),
      soCCCD: '1'.repeat(14),
      noiCap: '123456',
      ghiChu: 'x'.repeat(256),
    });
    expect(errors.soCCCD).toBeTruthy();
    expect(errors.noiCap).toBeTruthy();
    expect(errors.ghiChu).toBeTruthy();
    expect(errors.ngaySinh).toBeUndefined();
  });
  it('rejects invalid and inconsistent dates', () => {
    const errors = validateRecruitment({
      ...emptyRecruitment(),
      ngaySinh: '2025-02-29',
      ngayTiepNhanHoSo: '2026-10-02',
      ngayTiepNhan: '2026-10-01',
    });
    expect(errors.ngaySinh).toBeTruthy();
    expect(errors.ngayTiepNhan).toBeTruthy();
  });
});
