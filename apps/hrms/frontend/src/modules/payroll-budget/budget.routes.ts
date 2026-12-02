import type { RouteRecordRaw, RouteLocationNormalized } from 'vue-router';
import { payrollMonth } from '@/views/payroll/payroll-preview';
export function historicalBudgetRedirect(to: RouteLocationNormalized) {
  const match = /^DTL-(\d{4})(\d{2})$/.exec(String(to.params.id || ''));
  const period = match ? match[1] + '-' + match[2] : '';
  if (period && period < payrollMonth())
    return {
      name: 'budget-reports',
      query: {
        period,
        ...(typeof to.query.version === 'string' ? { version: to.query.version } : {}),
      },
    };
}
export const budgetRoutes: RouteRecordRaw[] = [
  {
    path: 'payroll-budget',
    name: 'budget-dashboard',
    component: () => import('./BudgetDashboard.vue'),
  },
  { path: 'payroll-budget/list', name: 'budget-list', component: () => import('./BudgetList.vue') },
  {
    path: 'payroll-budget/new',
    name: 'budget-create',
    component: () => import('./BudgetCreate.vue'),
  },
  {
    path: 'payroll-budget/reports',
    name: 'budget-reports',
    component: () => import('./BudgetReports.vue'),
  },
  {
    path: 'payroll-budget/:id/review',
    name: 'budget-review',
    beforeEnter: historicalBudgetRedirect,
    component: () => import('./BudgetReview.vue'),
  },
  {
    path: 'payroll-budget/:id',
    name: 'budget-detail',
    beforeEnter: historicalBudgetRedirect,
    component: () => import('./BudgetDetail.vue'),
  },
].map((route) => ({
  ...route,
  meta: {
    module: 'payroll',
    budgetRestricted: ['budget-detail', 'budget-review'].includes(route.name),
  },
}));
