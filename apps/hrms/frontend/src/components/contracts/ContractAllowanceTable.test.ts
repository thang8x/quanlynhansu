import { renderToString } from '@vue/server-renderer';
import { createSSRApp } from 'vue';
import { describe, expect, it } from 'vitest';
import ContractAllowanceTable from './ContractAllowanceTable.vue';

describe('contract sidebar allowance table', () => {
  it('renders names from contract details without requiring the edit-form catalog', async () => {
    const html = await renderToString(createSSRApp(ContractAllowanceTable, {
      readonly: true,
      modelValue: [
        { maPhuCap: 'PC01', tenPhuCap: 'Meal allowance', soTien: 500000 },
        { maPhuCap: 'PC02', tenPhuCap: 'Transport allowance', soTien: 200000, isActive: false },
      ],
    }));
    expect(html).toContain('Meal allowance');
    expect(html).toContain('Transport allowance');
    expect(html).toContain('PC01');
    expect(html).toContain('PC02');
    expect(html).not.toContain('p-select');
  });
});
