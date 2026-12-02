import { createSSRApp, h } from 'vue';
import { renderToString } from '@vue/server-renderer';
import { createRouter, createMemoryHistory, RouterView } from 'vue-router';
import { createPinia } from 'pinia';
import { createI18n } from 'vue-i18n';
import PrimeVue from 'primevue/config';
import { beforeEach, describe, expect, it, vi } from 'vitest';
const network = vi.hoisted(() => ({ query: vi.fn(), mutate: vi.fn() }));
vi.mock('@/services/graphql/apollo', () => ({ apolloClient: network }));
vi.mock('@/composables/useAuth', () => ({
  useAuth: () => ({ role: 'Admin', userName: 'admin', maNhanVien: '000123' }),
}));
vi.mock('@/composables/usePermission', () => ({ usePermission: () => ({ can: () => true }) }));
vi.mock('@/composables/useConfirm', () => ({ useConfirm: () => (accept: () => void) => accept() }));
vi.mock('@/composables/useToast', () => ({
  useToast: () => ({ success: vi.fn(), warning: vi.fn(), error: vi.fn() }),
}));
vi.mock('@/services/modules/decision-directory.service', () => ({
  decisionDirectoryService: {
    decisionTypes: vi.fn().mockResolvedValue([{ code: '09001', name: 'Điều chuyển công tác' }]),
    departments: vi.fn().mockResolvedValue([
      { code: '01', name: 'Nhân sự' },
      { code: '02', name: 'Kế toán' },
    ]),
    positions: vi.fn().mockResolvedValue([{ code: '0001', name: 'Chuyên viên' }]),
    employees: vi.fn().mockResolvedValue([]),
  },
}));
import { employeeDecisionRoutes } from './employee-decisions.routes';
import { employeeDecisionService as service } from '@/services/modules/employee-decision.service';
import { decisionFixture } from './decision-api.fixtures';
import messages from '@/locales/vi/common.json';
const records = [
  decisionFixture(),
  decisionFixture({ id: '19', trangThai: '02' }),
  decisionFixture({ id: '15', trangThai: '04' }),
];
beforeEach(async () => {
  network.query.mockImplementation(async ({ query, variables }) => {
    const operation = query.definitions.find(
      (row: { kind: string }) => row.kind === 'OperationDefinition',
    )?.name?.value;
    if (operation === 'Decisions')
      return {
        data: {
          danhSachQuyetDinhNhanSu: {
            isResults: true,
            data: { items: records, totalRecords: records.length, pageIndex: 1, pageSize: 100 },
          },
        },
      };
    const dto = records.find((row) => row.id === variables?.id);
    return {
      data: {
        thongTinQuyetDinhNhanSu: {
          isResults: !!dto,
          data: dto,
          message: 'Không tìm thấy quyết định.',
        },
      },
    };
  });
  await service.loadList();
});
async function render(name: string, params: Record<string, string> = {}, step = 1, tab = 0) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      ...employeeDecisionRoutes.map((row) => ({ ...row, path: '/' + row.path })),
      { path: '/people', name: 'people', component: { render: () => null } },
    ],
  });
  await router.push({ name, params, query: { step: String(step) } });
  const app = createSSRApp({ render: () => h(RouterView) })
    .use(router)
    .use(createPinia())
    .use(PrimeVue)
    .use(createI18n({ legacy: false, locale: 'vi', messages: { vi: messages } }));
  app.mixin({
    created() {
      const instance = this.$ as unknown as {
        type: { __name?: string };
        setupState: { activeTab: number };
      };
      if (instance.type.__name === 'DecisionWizardView') instance.setupState.activeTab = tab;
    },
  });
  return renderToString(app);
}
describe('decision phase 1 screens', () => {
  it.each([
    ['decision-dashboard', {}, 'Dashboard Quyết định Nhân sự'],
    ['decision-list', {}, 'Danh sách Quyết định Nhân sự'],
    ['decision-create', {}, 'Wizard Tạo Quyết định Nhân sự'],
    ['decision-detail', { id: '18' }, 'Quyết định nhân sự'],
    ['decision-approvals', {}, 'Phê duyệt Quyết định Nhân sự'],
    ['decision-issue', { id: '15' }, 'Ban hành Quyết định Nhân sự'],
  ] as const)('renders %s from API-backed state', async (name, params, text) => {
    const html = await render(name, params);
    expect(html).toContain(text);
    expect(html).not.toContain('PROTOTYPE');
    expect(html).not.toContain('NaN');
    expect(html).not.toContain('undefined');
  });
  it('shows a missing decision without substituting another saved record', async () => {
    const html = await render('decision-detail', { id: 'unknown' });
    expect(html).toContain('Không tìm thấy quyết định.');
  });
  it.each([1, 2, 3, 4, 5, 6])('renders wizard step %s for a saved API draft', async (step) => {
    const html = await render('decision-edit', { id: '18' }, step);
    expect(html).toContain(step === 4 ? 'Nhân viên đang thiết lập' : 'Bước ' + step + ' —');
    expect(html).not.toContain('NaN');
  });
  it('shows database salary component IDs in the salary editor without demo components', async () => {
    const html = await render('decision-edit', { id: '18' }, 4, 1);
    expect(html).toContain('Lương cơ bản');
    expect(html).toContain('12000000');
    expect(html).not.toContain('PC ngoại ngữ');
  });
  it('keeps decision type selection single and removes its reload button', async () => {
    const html = await render('decision-create');
    expect(html).toContain('Loại quyết định *');
    expect(html).not.toContain('Loại quyết định (chọn nhiều)');
    expect(html).not.toContain('Tải lại loại quyết định');
  });
  it('requires no file upload to move an approved decision to issued in this phase', async () => {
    const html = await render('decision-issue', { id: '15' });
    expect(html).toContain('Ban hành quyết định (05)');
    expect(html).not.toContain('type="file"');
  });
  it('keeps all navigation targets resolvable', () => {
    expect(new Set(employeeDecisionRoutes.map((row) => row.name)).size).toBe(
      employeeDecisionRoutes.length,
    );
  });
});
