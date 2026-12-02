import { renderToString } from '@vue/server-renderer';
import { createSSRApp } from 'vue';
import PrimeVue from 'primevue/config';
import { expect, it, vi } from 'vitest';
import PayrollSetupPanel from './PayrollSetupPanel.vue';
vi.mock('@/services/modules/record.service', () => ({ recordService: {} }));
vi.mock('@/services/modules/service-charge.service', () => ({
  getServiceChargeConfig: vi.fn(),
  saveServiceChargeConfig: vi.fn(),
}));
vi.mock('@/views/service-charge/ServiceChargeWorkspace.vue', async () => {
  const { h } = await import('vue');
  return {
    default: {
      props: ['period', 'payrollId', 'editable'],
      render(this: { period: string; payrollId: number; editable: boolean }) {
        return h('div', {
          'data-testid': 'service-charge-api',
          'data-period': this.period,
          'data-payroll-id': this.payrollId,
          'data-editable': String(this.editable),
        });
      },
    },
  };
});

async function render(preview: object, initialSection = 'period', editable = true) {
  return renderToString(
    createSSRApp(PayrollSetupPanel, {
      period: '2026-11',
      preview,
      employees: [],
      editable,
      loading: false,
      initialSection,
      payroll:
        'setup' in preview
          ? { id: 42, tinhTrang: 'TAO_MOI', kyChamCongId: 5, tienTe: 'VND' }
          : null,
      attendance: null,
      saving: false,
    }).use(PrimeVue),
  );
}

it('locks Service Charge until a payroll period exists and removes the old budget section', async () => {
  const html = await render({}, 'svc');
  expect((html.match(/<button[^>]*disabled/g) || []).length).toBe(1);
  expect(html).toContain('Tạo kỳ lương');
  expect(html).not.toContain('<select');
  expect(html).toContain('2026-11-01');
  expect(html).toContain('2026-11-30');
  expect(html).not.toContain('Quỹ Service Charge dự kiến');
  expect(html).not.toContain('Dự toán lương');
});

it('connects the pictured payroll tab to the real Service Charge workspace for the selected period', async () => {
  const html = await render({ setup: { from: '2026-11-01', to: '2026-11-30' } }, 'svc');
  expect(html).toContain('data-testid="service-charge-api"');
  expect(html).toContain('data-period="2026-11"');
  expect(html).toContain('data-payroll-id="42"');
  expect(html).not.toContain('Quỹ Service Charge dự kiến');
  expect(html).not.toContain('Phân bổ minh họa');
  expect(html).not.toContain('Lưu dự toán mẫu');
  expect(html).not.toContain('<form');
  expect(html).not.toContain('<button disabled');
});

it('renders the current closed period in read-only mode', async () => {
  const html = await render(
    { setup: { from: '2026-11-01', to: '2026-11-30' }, closed: true },
    'period',
    false,
  );
  expect(html).toContain('chế độ xem');
  expect(html).toMatch(/<input[^>]*disabled/);
  expect(html).toMatch(/<button[^>]*disabled/i);
});
