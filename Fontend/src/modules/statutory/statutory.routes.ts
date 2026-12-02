import type { RouteRecordRaw, RouteLocationNormalized } from 'vue-router';
import {
  canStatutory,
  resolveStatutorySection,
  statutoryNavigation,
  type ExistingPermissionCheck,
} from './statutory-navigation';
const insuranceSettings = statutoryNavigation.find((item) => item.key === 'insurance-settings')!;
const insuranceSubmissions = statutoryNavigation.find((item) => item.key === 'insurance-submissions')!;
const insuranceUnits = statutoryNavigation.find((item) => item.key === 'insurance-units')!;
const insuranceMovements = statutoryNavigation.find((item) => item.key === 'insurance-movements')!;
export const statutoryRoutes: RouteRecordRaw[] = [
  {
    path: 'statutory',
    name: 'statutory-home',
    component: () => import('./StatutoryHome.vue'),
    meta: { module: 'statutory', statutoryPermission: 'STATUTORY_VIEW' },
  },
  {
    path: insuranceSettings.path.slice(1),
    name: insuranceSettings.routeName,
    component: () => import('./InsuranceRateList.vue'),
    meta: { module: 'statutory', statutoryPermission: insuranceSettings.permission },
  },
  {
    path: insuranceUnits.path.slice(1),
    name: insuranceUnits.routeName,
    component: () => import('./InsuranceUnitWorkspace.vue'),
    meta: { module: 'statutory', statutoryPermission: insuranceUnits.permission },
  },
  {
    path: insuranceSubmissions.path.slice(1),
    name: insuranceSubmissions.routeName,
    component: () => import('./InsuranceRecordList.vue'),
    meta: { module: 'statutory', statutoryPermission: insuranceSubmissions.permission },
  },
  {
    path: insuranceSubmissions.path.slice(1) + '/new',
    name: 'insurance-declaration-create',
    component: () => import('./InsuranceDeclarationPage.vue'),
    meta: { module: 'statutory', statutoryPermission: 'INSURANCE_SUBMISSION_MANAGE' },
  },
  {
    path: insuranceSubmissions.path.slice(1) + '/:maNV/edit',
    name: 'insurance-declaration-edit',
    component: () => import('./InsuranceDeclarationPage.vue'),
    meta: { module: 'statutory', statutoryPermission: 'INSURANCE_SUBMISSION_MANAGE' },
  },
  {
    path: insuranceMovements.path.slice(1),
    name: insuranceMovements.routeName,
    component: () => import('./InsuranceMovementWorkspace.vue'),
    meta: { module: 'statutory', statutoryPermission: insuranceMovements.permission },
  },
  {
    path: insuranceMovements.path.slice(1) + '/new',
    name: 'insurance-movement-create',
    component: () => import('./InsuranceMovementFormPage.vue'),
    meta: { module: 'statutory', statutoryPermission: 'INSURANCE_MOVEMENT_MANAGE' },
  },
  {
    path: insuranceMovements.path.slice(1) + '/:id/edit',
    name: 'insurance-movement-edit',
    component: () => import('./InsuranceMovementFormPage.vue'),
    meta: { module: 'statutory', statutoryPermission: 'INSURANCE_MOVEMENT_MANAGE' },
  },
  ...(['insurance', 'pit'] as const).flatMap((section) => [
    { path: section, redirect: { name: 'statutory-home', query: { section } } },
    { path: section + '/:id', redirect: { name: 'statutory-home', query: { section } } },
  ]),
];
export function statutoryRouteGuard(
  to: Pick<RouteLocationNormalized, 'meta' | 'name' | 'query' | 'hash'>,
  can: ExistingPermissionCheck,
) {
  if (!to.meta.statutoryPermission) return;
  if (!canStatutory(String(to.meta.statutoryPermission), can)) return '/forbidden';
  if (to.name === 'statutory-home') {
    const section = resolveStatutorySection(to.query.section, can);
    if (!section) return '/forbidden';
    if (to.query.section !== section)
      return {
        name: 'statutory-home',
        query: { ...to.query, section },
        hash: to.hash,
        replace: true,
      };
  }
}
