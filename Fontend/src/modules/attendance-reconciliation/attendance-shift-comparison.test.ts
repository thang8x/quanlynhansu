import { renderToString } from '@vue/server-renderer';
import { expect, it } from 'vitest';
import { createSSRApp } from 'vue';
import AttendanceShiftComparison from './AttendanceShiftComparison.vue';

it('compares scheduled and actual times for an overnight shift with no check-out', async () => {
  const app = createSSRApp(AttendanceShiftComparison, {
    detail: {
      gioBatDauCa: '22:00',
      gioKetThucCa: '06:00',
      ngayGioVaoThucTe: '2026-11-12T22:03:00',
      ngayGioRaThucTe: null,
    },
  });
  const html = await renderToString(app);

  expect(html).toContain('<th scope="col">Theo ca</th><th scope="col">Thực tế</th>');
  const rows = html.match(/<tr>.*?<\/tr>/g) ?? [];
  expect(rows[1]).toContain('<th scope="row">Giờ vào</th><td>22:00</td>');
  expect(rows[1]).toContain('<td>2026-11-12T22:03:00</td>');
  expect(rows[2]).toContain('<th scope="row">Giờ ra</th><td>06:00</td>');
  expect(rows[2]).toContain('<td>—</td>');
});
