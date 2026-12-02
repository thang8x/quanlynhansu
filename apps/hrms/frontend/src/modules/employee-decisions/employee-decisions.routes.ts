import type { RouteRecordRaw } from 'vue-router';
export const employeeDecisionRoutes: RouteRecordRaw[] = [
  {
    path: 'employee-decisions',
    name: 'decision-dashboard',
    component: () => import('./DecisionDashboardView.vue'),
  },
  {
    path: 'employee-decisions/list',
    name: 'decision-list',
    component: () => import('./DecisionListView.vue'),
  },
  {
    path: 'employee-decisions/new',
    name: 'decision-create',
    component: () => import('./DecisionWizardView.vue'),
    meta: { decisionAction: 'create' },
  },
  {
    path: 'employee-decisions/approvals',
    name: 'decision-approvals',
    component: () => import('./DecisionApprovalView.vue'),
  },
  {
    path: 'employee-decisions/issue',
    name: 'decision-issue-queue',
    component: () => import('./DecisionIssueView.vue'),
    meta: { decisionAction: 'issue' },
  },
  {
    path: 'employee-decisions/history',
    name: 'decision-history',
    component: () => import('./EmployeeMovementHistoryView.vue'),
  },
  {
    path: 'employee-decisions/:id/edit',
    name: 'decision-edit',
    component: () => import('./DecisionWizardView.vue'),
    meta: { decisionAction: 'edit' },
  },
  {
    path: 'employee-decisions/:id/issue',
    name: 'decision-issue',
    component: () => import('./DecisionIssueView.vue'),
    meta: { decisionAction: 'issue' },
  },
  {
    path: 'employee-decisions/:id',
    name: 'decision-detail',
    component: () => import('./DecisionDetailView.vue'),
  },
].map((route) => ({ ...route, meta: { ...route.meta, module: 'employee-decisions' } }));
