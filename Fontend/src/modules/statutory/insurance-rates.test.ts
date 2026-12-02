import { expect, it } from 'vitest';
import { parseRate, rateForm, rateInput, totalRate, validateRateForm } from './insurance-rates';

it('preserves decimal percentages and calculates totals without floating point artifacts', () => {
  const form = {
    ...rateForm(),
    tuNgay: '2026-11-06',
    tyLeDNBHXH: '17,5',
    tyLeDNBHYT: '3',
    tyLeDNBHTN: '1',
    tyLeNLDBHXH: '8',
    tyLeNLDBHYT: '1.5',
    tyLeNLDBHTN: '0',
  };
  expect(validateRateForm(form)).toEqual({});
  expect(rateInput(form)).toMatchObject({ denNgay: null, tyLeDNBHXH: 17.5, tyLeNLDBHTN: 0 });
  expect(totalRate(form, 'DN')).toBe(21.5);
  expect(totalRate(form, 'NLD')).toBe(9.5);
  expect(totalRate(form, 'DN', 'NLD')).toBe(31);
  expect(totalRate({ ...form, tyLeDNBHXH: '0.1', tyLeDNBHYT: '0.2', tyLeDNBHTN: '0' }, 'DN')).toBe(
    0.3,
  );
});

it('rejects missing required values, excess precision and reversed effective dates', () => {
  const empty = rateForm();
  expect(Object.keys(validateRateForm(empty))).toHaveLength(7);
  expect(totalRate(empty, 'DN', 'NLD')).toBeNull();
  for (const rate of ['-1', '100,01', '1.234', '1e1', '1,2.3', 'Infinity'])
    expect(parseRate(rate)).toBeNull();
  expect(parseRate('100,00')).toBe(100);
  expect(validateRateForm({ ...empty, tuNgay: '2026-02-30' }).tuNgay).toBeDefined();
  expect(
    validateRateForm({ ...empty, tuNgay: '2026-11-06', denNgay: '2026-11-05' }).denNgay,
  ).toBeDefined();
});
