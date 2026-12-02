import { createSSRApp, ref } from 'vue';
import { renderToString } from '@vue/server-renderer';
import PrimeVue from 'primevue/config';
import { beforeEach, expect, it, vi } from 'vitest';
import ServiceChargeWorkspace from './ServiceChargeWorkspace.vue';

const test = vi.hoisted(() => ({ state: {} as Record<string, unknown>, workspace: vi.fn() }));
vi.mock('./useServiceChargeWorkspace', () => ({
  useServiceChargeWorkspace: (...args: unknown[]) => {
    test.workspace(...args);
    return test.state;
  },
}));
vi.mock('@/composables/usePermission', () => ({ usePermission: () => ({ can: () => true }) }));
vi.mock('@/services/modules/service-charge.service', () => ({
  getServiceChargeConfig: vi.fn(),
  saveServiceChargeConfig: vi.fn(),
}));
beforeEach(() => {
  test.workspace.mockClear();
  test.state = {
    period: ref('2026-10'),
    master: ref(null),
    list: ref(null),
    loading: ref(false),
    listLoading: ref(false),
    allocating: ref(false),
    loadError: ref(''),
    listError: ref(''),
    notice: ref(''),
    success: ref(false),
    load: vi.fn(),
    loadStaff: vi.fn(),
    allocate: vi.fn(),
  };
});
function render(editable = true) {
  return renderToString(
    createSSRApp(ServiceChargeWorkspace, {
      period: '2026-10',
      payrollId: '42',
      embedded: true,
      editable,
    }).use(PrimeVue),
  );
}

it('offers real master setup in the payroll tab when the selected month has no master', async () => {
  const html = await render();
  expect(html).toContain('chưa thiết lập kỳ Service Charge Master tháng 10/2026');
  expect(html).toContain('Thiết lập phí phục vụ trong kỳ');
  expect(html).not.toContain('Thiết lập kỳ lương');
  const periodGetter = test.workspace.mock.lastCall![0] as () => string;
  expect(periodGetter()).toBe('2026-10');
});

it('renders staff returned by the view and the allocation action instead of example employees', async () => {
  test.state.master = ref({
    id: '21',
    kyLuong: '42',
    trangThai: 'FIXING',
    quyScThang: 100.01,
    quyScThangTruoc: 0,
  });
  test.state.list = ref({
    items: [
      {
        id: '1',
        ho: 'Trần',
        tenDem: 'Thị',
        ten: 'Bình',
        maNhanVien: 'SC0001',
        ngaySinh: '1990-01-01',
        gender: 'Nữ',
        maBoPhan: 'SC',
        tenBoPhan: 'Nhà hàng',
        maChucVu: 'TEST',
        tenChucVu: 'Nhân viên',
        heSoSC: 1,
        soTienSC: 100.01,
      },
    ],
    totalCount: 1,
    tongTienSC: 100.01,
    page: 1,
    pageSize: 20,
  });
  const html = await render();
  expect(html).toContain('Trần Thị Bình');
  expect(html).toContain('SC0001');
  expect(html).toContain('Phân bổ phí phục vụ');
  expect(html).not.toContain('Phân bổ minh họa');
  expect(html).not.toContain('Lưu dự toán mẫu');
});

it('disables editing actions when the payroll tab is read-only', async () => {
  const html = await render(false);
  expect(html).not.toContain('Thiết lập phí phục vụ trong kỳ');
});
