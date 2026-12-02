import { beforeEach, expect, it, vi } from 'vitest';
import { print } from 'graphql';
import {
  deleteMovementType,
  listFilteredMovements,
  saveMovement,
  saveMovementType,
} from './insurance-movements.service';
import type { MovementInput, MovementTypeInput } from './insurance-movements';

const client = vi.hoisted(() => ({ query: vi.fn(), mutate: vi.fn() }));
vi.mock('@/services/graphql/apollo', () => ({ apolloClient: client }));

beforeEach(() => {
  client.query.mockReset();
  client.mutate.mockReset();
});

const result = (data: unknown) => ({ data: { result: { isResults: true, data } } });
const record = (maBienDong: number, maBoPhan: string, tuThang: string) => ({
  maBienDong,
  maBoPhan,
  tuThang,
});

it('applies department and month across pages while sending the type to the API', async () => {
  const match = record(3, 'IT ', '2026-11-01');
  client.query
    .mockResolvedValueOnce(
      result({
        totalPages: 2,
        items: [record(1, 'IT', '2026-10-01'), record(2, 'HR', '2026-11-01')],
      }),
    )
    .mockResolvedValueOnce(result({ totalPages: 2, items: [match] }));
  const rows = await listFilteredMovements(
    { type: 'TANG', department: 'IT', month: '2026-11' },
    new AbortController().signal,
  );
  expect(rows).toEqual([match]);
  expect(client.query.mock.calls.map(([request]) => request.variables)).toEqual([
    { maLoaiBienDong: 'TANG', pageIndex: 1, pageSize: 200 },
    { maLoaiBienDong: 'TANG', pageIndex: 2, pageSize: 200 },
  ]);
});

it('preserves the employee and numeric BHXH unit identifier when creating and editing', async () => {
  client.mutate.mockResolvedValue(result({ maBienDong: 12 }));
  const input = { maNV: '000021', maDonViBHXH: 42, maLoaiBienDong: 'TANG' } as MovementInput;
  await saveMovement(input);
  await saveMovement(input, 12);
  const [create, update] = client.mutate.mock.calls.map(([request]) => request);
  expect(print(create.mutation)).toContain('createBHXHBienDong(input: $input)');
  expect(create.variables).toEqual({ input });
  expect(print(update.mutation)).toContain('updateBHXHBienDong(maBienDong: $id, input: $input)');
  expect(update.variables).toEqual({ id: 12, input });
});

it('sends the catalog code separately and reports a rejected delete', async () => {
  const input = { tenLoaiBienDong: 'Tăng mới', trangThai: true } as MovementTypeInput;
  client.mutate.mockResolvedValueOnce(result({ maLoaiBienDong: 'TANG', ...input }));
  await saveMovementType('TANG', input, true);
  expect(client.mutate.mock.calls[0][0].variables).toEqual({ code: 'TANG', input });
  client.mutate.mockResolvedValueOnce({
    data: { result: { isResults: false, message: 'REFERENCE_CONFLICT' } },
  });
  await expect(deleteMovementType('TANG')).rejects.toThrow('Dữ liệu đang được tham chiếu');
});
