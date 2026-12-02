import { beforeEach, expect, it, vi } from 'vitest';
import { Kind } from 'graphql';
const { mutate } = vi.hoisted(() => ({ mutate: vi.fn() }));
vi.mock('@/services/graphql/apollo', () => ({ apolloClient: { mutate } }));
import { saveManualAssignments, type ManualAssignmentInput } from './schedule-manual.service';
const row: ManualAssignmentInput = {
  id: null,
  maBoPhan: '01',
  maChucVu: 'CV01',
  maCa: 'A001',
  maNhanVien: 'NV01',
  ngayLamViec: '2099-11-04',
  thoiGianBatDau: '2099-11-04T08:00:00Z',
  thoiGianKetThuc: '2099-11-04T16:00:00Z',
};
beforeEach(() => mutate.mockReset());
it('sends the exact list contract, nullable IDs and bigint IDs without precision loss', async () => {
  const result = { tongSo: 2, soThemMoi: 1, soCapNhat: 1 };
  mutate.mockResolvedValueOnce({ data: { phanCongCaManual: { isResults: true, data: result } } });
  expect(
    await saveManualAssignments([
      row,
      { ...row, id: '9007199254740993', maNhanVien: 'NV02', maCa: 'A"\\001' },
    ]),
  ).toEqual(result);
  const options = mutate.mock.lastCall![0];
  expect(options.errorPolicy).toBe('none');
  const operation = options.mutation.definitions[0];
  const field = operation.selectionSet.selections[0];
  expect(field.name.value).toBe('phanCongCaManual');
  const values = field.arguments[0].value.values;
  expect(
    values[0].fields.find((item: { name: { value: string } }) => item.name.value === 'id').value
      .kind,
  ).toBe(Kind.NULL);
  expect(
    values[1].fields.find((item: { name: { value: string } }) => item.name.value === 'id').value,
  ).toMatchObject({ kind: Kind.INT, value: '9007199254740993' });
  expect(
    values[1].fields.find((item: { name: { value: string } }) => item.name.value === 'maCa').value
      .value,
  ).toBe('A"\\001');
  expect(
    values[0].fields.map((item: { name: { value: string } }) => item.name.value).sort(),
  ).toEqual(Object.keys(row).sort());
});
it('rejects empty, oversized and duplicate batches before sending an API request', async () => {
  await expect(saveManualAssignments([])).rejects.toThrow('scheduleManual.errors.batch');
  await expect(saveManualAssignments(Array(10001).fill(row))).rejects.toThrow(
    'scheduleManual.errors.batch',
  );
  await expect(saveManualAssignments([row, row])).rejects.toThrow(
    'scheduleManual.errors.duplicate',
  );
  for (const id of ['0', '-1', '1) { hacked }', '9223372036854775808'])
    await expect(saveManualAssignments([{ ...row, id }])).rejects.toThrow(
      'scheduleManual.errors.id',
    );
  expect(mutate).not.toHaveBeenCalled();
});
it('surfaces unsuccessful, missing and network responses', async () => {
  mutate.mockResolvedValueOnce({
    data: {
      phanCongCaManual: { isResults: false, message: 'XEPCA_MANUAL_TIME_OVERLAP', data: null },
    },
  });
  await expect(saveManualAssignments([row])).rejects.toThrow('XEPCA_MANUAL_TIME_OVERLAP');
  mutate.mockResolvedValueOnce({ data: null });
  await expect(saveManualAssignments([row])).rejects.toThrow('scheduleManual.errors.save');
  mutate.mockRejectedValueOnce(new Error('network'));
  await expect(saveManualAssignments([row])).rejects.toThrow('network');
});
