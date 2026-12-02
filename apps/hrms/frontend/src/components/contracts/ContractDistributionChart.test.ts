import { createSSRApp } from 'vue';
import { renderToString } from '@vue/server-renderer';
import { describe, expect, it } from 'vitest';
import Chart from './ContractDistributionChart.vue';
const items = [
  { ma: '07001', ten: 'Thử việc', soLuong: 3, dangHieuLuc: 2, choKy: 1 },
  { ma: '07002', ten: 'Xác định thời hạn', soLuong: 7, dangHieuLuc: 5, choKy: 0 },
];
describe('contract distribution charts', () => {
  it('renders accessible donut labels, counts and proportions from API groups', async () => {
    const html = await renderToString(
      createSSRApp(Chart, { items, variant: 'donut', label: 'Theo loại' }),
    );
    expect(html).toContain('<svg');
    expect(html).toContain('10 hợp đồng');
    expect(html).toContain('30.0%');
    expect(html).toContain('70.0%');
    expect(html).toContain('Thử việc');
  });
  it('renders a department bar chart without dropping unassigned contracts', async () => {
    const html = await renderToString(
      createSSRApp(Chart, {
        items: [
          ...items,
          { ma: '__NONE', ten: 'Chưa phân bộ phận', soLuong: 2, dangHieuLuc: 0, choKy: 0 },
        ],
        variant: 'bars',
        label: 'Theo bộ phận',
      }),
    );
    expect(html).toContain('bar-track');
    expect(html).toContain('Chưa phân bộ phận');
    expect(html).toContain('disabled');
  });
  it.each(['donut', 'bars'] as const)('renders a genuine empty state for %s', async (variant) => {
    const html = await renderToString(
      createSSRApp(Chart, { items: [], variant, label: 'Biểu đồ' }),
    );
    expect(html).toContain('Chưa có dữ liệu');
    expect(html).not.toContain('NaN');
  });
});
