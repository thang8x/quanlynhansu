import type { RouteRecordRaw } from 'vue-router';
export const settingsRoutes: RouteRecordRaw[] = [
  { path: 'settings', name: 'settings-home', component: () => import('./SettingsHome.vue'), meta: { module: 'settings' } },
  { path: 'settings/email', component: () => import('./EmailSettingsLayout.vue'), meta: { module: 'settings' }, children: [
    { path: '', redirect: { name: 'settings-email-config' } },
    { path: 'config', name: 'settings-email-config', component: () => import('./EmailConfigPanel.vue') },
    { path: 'templates', name: 'settings-email-templates', component: () => import('./EmailTemplatesPanel.vue') },
  ] },
];
