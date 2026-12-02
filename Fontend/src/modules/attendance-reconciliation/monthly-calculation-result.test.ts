import { expect, it } from 'vitest';
import { createSSRApp } from 'vue';
import { renderToString } from '@vue/server-renderer';
import MonthlyCalculationResult from './MonthlyCalculationResult.vue';

it.each([
  { result: 0, msg: 'Processed 30 days', success: true, role: 'status' },
  { result: -7, msg: 'Failed on 2026-11-12: Kỳ đã khóa.', success: false, role: 'alert' },
])('displays SQL result $result as $role with its message', async ({ result, msg, success, role }) => {
  const html = await renderToString(
    createSSRApp(MonthlyCalculationResult, { result: { result, msg }, message: msg, success }),
  );
  expect(html).toContain('role="' + role + '"');
  expect(html).toContain(msg);
  expect(html).toContain('Mã kết quả: ' + result);
});
