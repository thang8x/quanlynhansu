import { mkdirSync, writeFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { budgetWorkbook } from './budget-export';
it('exports an XLSX ZIP package with numeric cells and safe inline text', () => {
  const bytes = budgetWorkbook(
    [{ name: 'Nguyễn & An', amount: 123456, formula: '=1+1' }],
    ['name', 'amount', 'formula'],
    { name: 'Nhân viên', amount: 'Chi phí', formula: 'Ghi chú' },
  );
  mkdirSync('.tmp', { recursive: true });
  writeFileSync('.tmp/payroll-budget-export.xlsx', bytes);
  expect(Array.from(bytes.slice(0, 4))).toEqual([80, 75, 3, 4]);
  const text = new TextDecoder().decode(bytes);
  expect(text).toContain('xl/worksheets/sheet1.xml');
  expect(text).toContain('Nguyễn &amp; An');
  expect(text).toContain('<v>123456</v>');
  expect(text).toContain('<t xml:space="preserve">=1+1</t>');
  expect(text).not.toContain('<f>');
});
