import { beforeEach, expect, it, vi } from 'vitest';
import { indexInsuranceUnits, type InsuranceUnit, type InsuranceUnitInput } from './insurance-units';
import { deleteInsuranceUnit, listInsuranceUnits, saveInsuranceUnit } from './insurance-units.service';

const apollo = vi.hoisted(() => ({ query: vi.fn(), mutate: vi.fn() }));
vi.mock('@/services/graphql/apollo', () => ({ apolloClient: apollo }));

beforeEach(() => {
  apollo.query.mockReset();
  apollo.mutate.mockReset();
});

const unit = (id: number, idDonViCha: number | null) =>
  ({ id, idDonViCha, tenDonVi: 'Đơn vị ' + id }) as InsuranceUnit;
const page = (items: InsuranceUnit[]) => ({
  data: { danhSachBHXHDonVi: { isResults: true, data: { totalPages: 2, items } } },
});

it('loads all pages before associating units with their parents by ID', async () => {
  const root = unit(1, null);
  const child = unit(2, 1);
  const leaf = unit(3, 2);
  const orphan = unit(4, 100);
  apollo.query.mockResolvedValueOnce(page([leaf, orphan])).mockResolvedValueOnce(page([root, child]));

  const hierarchy = indexInsuranceUnits(await listInsuranceUnits(new AbortController().signal));

  expect(apollo.query.mock.calls.map(([request]) => request.variables.pageIndex)).toEqual([1, 2]);
  expect(hierarchy.roots.map(({ key }) => key)).toEqual(['4', '1']);
  expect(hierarchy.roots[1].children?.[0].children?.[0].data).toEqual(leaf);
  expect(hierarchy.children.get(1)).toEqual([child]);
});

it('passes the selected parent and province code unchanged to the create and update mutations', async () => {
  const child = unit(2, 1);
  const input = { idDonViCha: 1, tenTinhThanh: '01' } as InsuranceUnitInput;
  apollo.mutate
    .mockResolvedValueOnce({ data: { createBHXHDonVi: { isResults: true, data: child } } })
    .mockResolvedValueOnce({ data: { updateBHXHDonVi: { isResults: true, data: child } } });

  await expect(saveInsuranceUnit(input)).resolves.toEqual(child);
  await expect(saveInsuranceUnit({ ...input, idDonViCha: null }, 2)).resolves.toEqual(child);
  expect(apollo.mutate.mock.calls.map(([request]) => request.variables)).toEqual([
    { input },
    { id: 2, input: { ...input, idDonViCha: null } },
  ]);
});

it('surfaces reference conflicts instead of treating a rejected delete as successful', async () => {
  apollo.mutate.mockResolvedValue({
    data: { deleteBHXHDonVi: { isResults: false, message: 'REFERENCE_CONFLICT' } },
  });

  await expect(deleteInsuranceUnit(1)).rejects.toThrow('Đơn vị đang được tham chiếu');
});

