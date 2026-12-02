import { expect, it, vi } from 'vitest';
// Route-only tests must not initialize the browser-backed mock repository.
vi.mock('@/services/modules/record.service', () => ({ recordService: {} }));
vi.mock('@/stores/auth.store', () => ({ useAuthStore: vi.fn() }));
vi.mock('@/stores/permission.store', () => ({ usePermissionStore: vi.fn() }));
vi.mock('vue-router', async (original) => {
  const actual = await original<typeof import('vue-router')>();
  return { ...actual, createWebHistory: actual.createMemoryHistory };
});
import { router } from './index';
it('keeps assignment, reports and exchange routes while retiring the leave calendar', () => {
  for (const page of ['assign', 'reports', 'exchange'])
    expect(router.resolve('/schedules/' + page).meta.schedulePage).toBe(page);
  const retired = router.resolve('/schedules/leave-calendar').matched.at(-1)!;
  expect(retired.path).toBe('/schedules/:id');
  expect(retired.redirect).toBe('/schedules');
  expect(router.resolve('/leave').meta.module).toBe('leave');
});

it('adds the people hub without replacing existing module routes', () => {
  expect(router.resolve('/people').meta.peopleHub).toBe(true);
  expect(router.resolve('/employees').meta.module).toBe('employees');
  expect(router.resolve('/contracts').meta.module).toBe('contracts');
});

it('registers decision routes under the existing shell and preserves old paths', () => {
  expect(router.resolve('/employee-decisions').name).toBe('decision-dashboard');
  expect(router.resolve('/employee-decisions/new').meta.decisionAction).toBe('create');
  expect(router.resolve('/employee-decisions/decision-15/issue').meta.decisionAction).toBe('issue');
  expect(router.resolve('/employee-decisions/history').name).toBe('decision-history');
  const matched = router.resolve('/employee-decisions/list').matched;
  expect(matched[0].path).toBe('/');
  expect(router.resolve('/contracts').meta.module).toBe('contracts');
});
