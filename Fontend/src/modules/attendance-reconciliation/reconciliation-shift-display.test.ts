import { renderToString } from '@vue/server-renderer';
import { createSSRApp } from 'vue';
import ReconciliationCalendar from './ReconciliationCalendar.vue';
import { describe, expect, it } from 'vitest';
import {
  reconciliationShiftSymbol,
  type ReconciliationShift,
} from './reconciliation-shift-display';

const shifts = new Map<string, ReconciliationShift>([
  ['CA01', { code: 'HC', scheduleType: 'ADMINISTRATIVE' }],
  ['N001', { code: 'N', scheduleType: 'ROTATING' }],
]);

describe('reconciliation shift display', () => {
  it('shows OFF for administrative shifts at weekends and the catalog symbol on weekdays', () => {
    expect(reconciliationShiftSymbol(' ca01 ', true, shifts)).toBe('OFF');
    expect(reconciliationShiftSymbol('CA01', false, shifts)).toBe('HC');
    expect(reconciliationShiftSymbol('HC', true, shifts)).toBe('OFF');
  });

  it('keeps rotating shifts at weekends and shows explicit days off as OFF on any day', () => {
    expect(reconciliationShiftSymbol('N001', true, shifts)).toBe('N');
    expect(reconciliationShiftSymbol('DO000', false, shifts)).toBe('OFF');
    expect(reconciliationShiftSymbol('off', true, shifts)).toBe('OFF');
    expect(reconciliationShiftSymbol('UNKNOWN', true, shifts)).toBe('UNKNOWN');
    expect(reconciliationShiftSymbol(null, true, shifts)).toBe('');
  });
});

it.each(['passed', 'abnormal'] as const)(
  'renders shift symbols in the %s calendar',
  async (status) => {
    const rows = [
      ['2026-11-27', 'NV01', 'CA01'],
      ['2026-11-28', 'NV01', 'CA01'],
      ['2026-11-29', 'NV01', 'CA01'],
      ['2026-11-28', 'NV02', 'N001'],
    ].map(([ngayChamCong, maNhanVien, maCa], index) => ({
      kiemTraKyCongDetailId: index + 1,
      ngayChamCong,
      maNhanVien,
      maCa,
      maLoi: status === 'abnormal' ? 'E6' : null,
    }));
    const app = createSSRApp(ReconciliationCalendar, {
      rows,
      shifts,
      status,
      positions: new Map(),
      year: 2026,
      month: 11,
      formatDate: (value: string) => value,
      codeLabel: () => '',
    });
    const html = await renderToString(app);

    const buttons = [
      ...html.matchAll(/<button[^>]*aria-label="([^"]+)"[^>]*>([^<]+)<\/button>/g),
    ].map(([, label, text]) => [label, text.trim()]);
    expect(buttons).toEqual([
      ['NV01, 2026-11-27, HC', 'HC'],
      ['NV01, 2026-11-28, OFF', 'OFF'],
      ['NV01, 2026-11-29, OFF', 'OFF'],
      ['NV02, 2026-11-28, N', 'N'],
    ]);
  },
);

it('renders OFF for administrative weekends marked as passed without a shift code', async () => {
  const rows = [
    { maNhanVien: 'NV01', ngayChamCong: '2026-11-28', maCa: null, bangChamCongNgayId: 5 },
    { maNhanVien: 'NV01', ngayChamCong: '2026-11-29', maCa: '', bangChamCongNgayId: null },
    { maNhanVien: 'NV02', ngayChamCong: '2026-11-28', maCa: null, bangChamCongNgayId: null },
    { maNhanVien: 'NV02', ngayChamCong: '2026-11-29', maCa: null, bangChamCongNgayId: 6 },
    { maNhanVien: 'NV03', ngayChamCong: '2026-11-28', maCa: null, bangChamCongNgayId: null },
  ].map((row, index) => ({ ...row, kiemTraKyCongDetailId: index + 1, congDat: true }));
  const periodRows = [
    ...rows,
    { maNhanVien: 'NV01', maCa: 'CA01' },
    { maNhanVien: 'NV02', maCa: 'N001' },
    { maNhanVien: 'NV03', maCa: 'CA01' },
    { maNhanVien: 'NV03', maCa: 'N001' },
  ];
  const app = createSSRApp(ReconciliationCalendar, {
    rows,
    periodRows,
    shifts,
    status: 'passed',
    positions: new Map(),
    year: 2026,
    month: 11,
    formatDate: (value: string) => value,
    codeLabel: () => '',
  });
  const html = await renderToString(app);
  const buttons = [
    ...html.matchAll(/<button[^>]*aria-label="([^"]+)"[^>]*>([^<]+)<\/button>/g),
  ].map(([, label, text]) => [label, text.trim()]);

  expect(buttons).toEqual([
    ['NV01, 2026-11-28, OFF', 'OFF'],
    ['NV01, 2026-11-29, OFF', 'OFF'],
    ['NV02, 2026-11-28, -', '-'],
    ['NV02, 2026-11-29, -', '-'],
    ['NV03, 2026-11-28, -', '-'],
  ]);
  expect(html).toMatch(/class="recon-matrix-empty"[^>]*>-<\/span>/);
});
