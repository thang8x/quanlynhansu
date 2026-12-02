import { renderToString } from '@vue/server-renderer';
import { createSSRApp } from 'vue';
import { describe, expect, it } from 'vitest';
import ContractEmployeeInfo from './ContractEmployeeInfo.vue';
import type { EmployeeDto } from '@/types/employee.type';
const render = (employee: EmployeeDto) =>
  renderToString(createSSRApp(ContractEmployeeInfo, { employee }));
describe('contract employee information', () => {
  it('renders the requested profile fields using Vietnamese gender and date formatting', async () => {
    const html = await render({
      maNhanVien: 'NV1',
      hoTen: 'Employee A',
      gioiTinh: 'F',
      ngaySinh: '1990-01-02T00:00:00Z',
      diaChiThuongTru: 'Permanent address',
      diaChiLienHe: 'Contact address',
      email: 'a@example.com',
      soDienThoai: '0900000001',
    });
    for (const text of [
      'Employee A',
      'Nữ',
      '02/01/1990',
      'Permanent address',
      'a@example.com',
      '0900000001',
    ])
      expect(html).toContain(text);
    expect(html).not.toContain('Contact address');
  });
  it('uses name parts and contact address when full name and permanent address are missing', async () => {
    const html = await render({
      maNhanVien: 'NV1',
      ho: 'Nguyen',
      tenDem: 'Van',
      ten: 'A',
      diaChiThuongTru: ' ',
      diaChiLienHe: 'Contact address',
    });
    expect(html).toContain('Nguyen Van A');
    expect(html).toContain('Contact address');
    expect(html).not.toContain('undefined');
  });
  it('renders missing values without inventing personal information', async () => {
    const html = await render({ maNhanVien: 'NV1' });
    expect(html.match(/<dd[^>]*>/g)).toHaveLength(6);
    expect(html).not.toContain('undefined');
    expect(html).not.toContain('Invalid Date');
  });
});
