import { renderToString } from '@vue/server-renderer';
import { createSSRApp } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import PrimeVue from 'primevue/config';
import { createI18n } from 'vue-i18n';
import { describe, expect, it, vi } from 'vitest';
vi.mock('@/services/modules/record.service', () => ({ recordService: {} }));
vi.mock('@/composables/usePermission', () => ({ usePermission: () => ({ can: () => true }) }));
vi.mock('@/composables/useConfirm', () => ({ useConfirm: () => (accept: () => void) => accept() }));
import Dashboard from './BudgetDashboard.vue';
import List from './BudgetList.vue';
import Create from './BudgetCreate.vue';
import Detail from './BudgetDetail.vue';
import Review from './BudgetReview.vue';
import Reports from './BudgetReports.vue';
import { useBudgetPrototype } from './budget.store';
import { payrollMonth } from '@/views/payroll/payroll-preview';
import { monthOffset } from './budget';
import viMessages from '@/locales/vi/common.json';
const pages = [
  { name: 'budget-dashboard', path: '/payroll-budget', component: Dashboard, code: 'PB01' },
  { name: 'budget-list', path: '/payroll-budget/list', component: List, code: 'PB02' },
  { name: 'budget-create', path: '/payroll-budget/new', component: Create, code: 'PB03' },
  { name: 'budget-detail', path: '/payroll-budget/:id', component: Detail, code: 'PB04' },
  { name: 'budget-review', path: '/payroll-budget/:id/review', component: Review, code: 'PB05' },
  { name: 'budget-reports', path: '/payroll-budget/reports', component: Reports, code: 'PB06' },
];
async function render(name: string, query: Record<string, string> = {}) {
  const page = pages.find((item) => item.name === name)!;
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      ...pages.map((item) => ({ ...item, component: { render: () => null } })),
      { path: '/payroll/workspace', name: 'payroll-workspace', component: { render: () => null } },
    ],
  });
  await router.push({
    name,
    params:
      name === 'budget-detail' || name === 'budget-review'
        ? { id: 'DTL-' + payrollMonth().replace('-', '') }
        : {},
    query,
  });
  return renderToString(
    createSSRApp(page.component)
      .use(router)
      .use(PrimeVue)
      .use(createI18n({ legacy: false, locale: 'vi', messages: { vi: viMessages } })),
  );
}
describe('six payroll budget screens inside the existing application', () => {
  it.each(pages)(
    'renders $code with labeled prototype data and existing navigation',
    async (page) => {
      const html = await render(page.name);
      expect(html).toContain(page.code);
      expect(html).toContain('Prototype');
      expect(html).toContain('Tài chính');
      expect(html).not.toContain('NaN');
      expect(html).not.toContain('undefined');
    },
  );
  it('renders actual-vs-forecast for an approved historical snapshot without workflow actions', async () => {
    const html = await render('budget-reports', { period: monthOffset(payrollMonth(), -1) });
    expect(html).toContain('Kỳ quá khứ');
    expect(html).toContain('Thực tế đã chốt (mẫu)');
    expect(html).not.toContain('Owner phê duyệt');
    expect(html).not.toContain('Tính lại bản nháp');
  });
  it('does not invent a missing historical snapshot', async () => {
    const html = await render('budget-reports', { period: '2001-01' });
    expect(html).toContain('Chưa có báo cáo dự toán của kỳ này');
    expect(html).not.toContain('Thực tế đã chốt (mẫu)');
  });
  it('keeps invalid version links visibly empty instead of switching silently to another version', async () => {
    const html = await render('budget-detail', { version: '999' });
    expect(html).toContain('Không tìm thấy hồ sơ hoặc phiên bản');
  });
  it('starts with exactly one hotel-wide original for the current month', () => {
    const store = useBudgetPrototype();
    expect(store.documents.value.filter((doc) => doc.period === payrollMonth())).toHaveLength(1);
  });
});
