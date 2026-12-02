import { renderToString } from '@vue/server-renderer';
import PrimeVue from 'primevue/config';
import { expect, it, vi } from 'vitest';
import { createSSRApp } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { i18n } from '@/locales';
import AttendanceDetailView from './AttendanceDetailView.vue';

vi.mock('@/composables/useRecordDetail', async () => {
  const { ref } = await import('vue');
  return {
    useRecordDetail: () => ({
      row: ref({
        id: 'record-1',
        code: 'CC001',
        name: 'Nguyễn Văn An',
        employeeId: 'NV001',
        date: '2026-11-12',
        shift: '06:00–14:00',
        checkIn: '06:00',
        checkOut: null,
        hours: 0,
        lateMinutes: 0,
        status: 'pending',
      }),
      history: ref([]),
      loading: ref(false),
      error: ref(''),
    }),
  };
});

vi.mock('@/composables/usePermission', () => ({
  usePermission: () => ({ can: () => false }),
}));
vi.mock('@/composables/useConfirm', () => ({ useConfirm: () => vi.fn() }));
vi.mock('@/composables/useToast', () => ({ useToast: () => ({}) }));

it('renders the attendance summary with zero hours and a missing check-out', async () => {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/attendance/daily', component: { render: () => null } },
      { path: '/attendance/:id', component: AttendanceDetailView },
    ],
  });
  await router.push('/attendance/record-1');

  const app = createSSRApp(AttendanceDetailView);
  app.use(router).use(i18n).use(PrimeVue);
  const html = await renderToString(app);

  for (const text of [
    'Chi tiết chấm công',
    'Nguyễn Văn An',
    'Chờ phê duyệt',
    'Giờ vào',
    'Giờ ra',
    '06:00–14:00',
    'NV001',
    'Lịch sử điều chỉnh',
  ]) {
    expect(html).toContain(text);
  }
  expect(html).toContain('href="/attendance/daily"');
  expect(html.match(/<dd[^>]*>0<\/dd>/g)).toHaveLength(2);
  expect(html).toMatch(/Giờ ra<\/dt><dd[^>]*>—<\/dd>/);
});
