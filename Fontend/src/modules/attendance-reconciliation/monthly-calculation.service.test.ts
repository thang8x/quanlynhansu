import { beforeEach, expect, it, vi } from 'vitest';
import { print } from 'graphql';
import { calculateMonthlyAttendance, runAttendanceCalculation } from './monthly-calculation.service';

const api = vi.hoisted(() => ({ mutate: vi.fn() }));
vi.mock('@/services/graphql/apollo', () => ({ apolloClient: api }));
beforeEach(() => api.mutate.mockReset());

it('sends the exact period ID to the existing batch mutation', async () => {
  const result = { result: 0, msg: 'Processed 30 days' };
  api.mutate.mockResolvedValue({
    data: { tinhChamCongHangLoat: { isResults: true, message: '', data: result } },
  });
  expect(await calculateMonthlyAttendance('9007199254740993')).toEqual({
    isResults: true, message: result.msg, data: result,
  });
  const query = print(api.mutate.mock.calls[0][0].mutation);
  expect(query).toContain('tinhChamCongHangLoat(input: {kyChamCongId: 9007199254740993})');
  expect(query).toContain('result');
  expect(query).toContain('msg');
});

it.each(['', '0', '-1', '1) { a }', '9223372036854775808'])(
  'rejects invalid period ID %s before writing',
  async (id) => {
    await expect(calculateMonthlyAttendance(id)).rejects.toThrow();
    expect(api.mutate).not.toHaveBeenCalled();
  },
);

it('preserves the SQL code and message on a business failure', async () => {
  const result = { result: -7, msg: 'Failed on 2026-11-12: Kỳ đã khóa.' };
  api.mutate.mockResolvedValueOnce({
    data: { chamCongThang: { isResults: false, message: '', data: result } },
  });
  await expect(runAttendanceCalculation('52', { kind: 'month' })).resolves.toEqual({
    isResults: false, message: result.msg, data: result,
  });
  expect(api.mutate).toHaveBeenCalledTimes(1);
});

it('propagates transport failures without retrying the mutation', async () => {
  api.mutate.mockRejectedValueOnce(new Error('Mất kết nối.'));
  await expect(calculateMonthlyAttendance('52')).rejects.toThrow('Mất kết nối.');
  expect(api.mutate).toHaveBeenCalledTimes(1);
});
