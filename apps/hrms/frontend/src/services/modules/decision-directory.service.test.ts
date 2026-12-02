import { beforeEach, describe, expect, it, vi } from 'vitest';
const query = vi.hoisted(() => vi.fn());
vi.mock('@/services/graphql/apollo', () => ({ apolloClient: { query } }));
import {
  decisionDirectoryService as api,
  DECISION_EMPLOYEES,
  DECISION_POSITIONS,
} from './decision-directory.service';
beforeEach(() => vi.resetAllMocks());
describe('decision directory GraphQL adapter', () => {
  it('passes trimmed department to employee query and never substitutes demo salary data', async () => {
    query.mockResolvedValue({
      data: {
        danhSachNhanVien: {
          isResults: true,
          data: [
            {
              maNhanVien: '000123 ',
              hoTen: 'Nguyễn An ',
              tenBoPhan: 'Nhân sự ',
              tenChucVu: 'Chuyên viên ',
              trangThaiNhanVien: '1 ',
            },
          ],
        },
      },
    });
    const rows = await api.employees(' 01 ');
    expect(query).toHaveBeenCalledWith(
      expect.objectContaining({
        query: DECISION_EMPLOYEES,
        variables: { maBoPhan: '01' },
        fetchPolicy: 'no-cache',
      }),
    );
    expect(rows[0]).toMatchObject({
      id: '000123',
      name: 'Nguyễn An',
      state: '1',
      salaryLoaded: false,
      snapshot: { department: 'Nhân sự', position: 'Chuyên viên' },
    });
  });
  it('uses the department filter of the existing positions API', async () => {
    query.mockResolvedValue({
      data: {
        danhSachChucVu: {
          isResults: true,
          data: [{ maChucVu: '0001 ', tenChucVu: 'Chuyên viên ' }],
        },
      },
    });
    expect(await api.positions('01')).toEqual([{ code: '0001', name: 'Chuyên viên' }]);
    expect(query).toHaveBeenCalledWith(
      expect.objectContaining({ query: DECISION_POSITIONS, variables: { maBoPhan: '01' } }),
    );
  });
  it('does not present failed API responses as empty success or demo data', async () => {
    query.mockResolvedValue({
      data: { danhSachBoPhan: { isResults: false, message: 'Denied', data: [] } },
    });
    await expect(api.departments()).rejects.toThrow('Denied');
  });
});
it('validates the three directory operations against the generated backend schema', async () => {
  const { readFileSync } = await import('node:fs');
  const { buildSchema, validate } = await import('graphql');
  const { DECISION_DEPARTMENTS } = await import('./decision-directory.service');
  const schema = buildSchema(readFileSync('docs/decision-directory-schema.graphql', 'utf8'), {
    assumeValid: true,
    assumeValidSDL: true,
  });
  for (const document of [DECISION_DEPARTMENTS, DECISION_POSITIONS, DECISION_EMPLOYEES])
    expect(validate(schema, document).map((error) => error.message)).toEqual([]);
});
it('loads master category 09, trims values and excludes codes from other categories', async () => {
  query.mockResolvedValue({
    data: {
      danhSachMasterCode: {
        isResults: true,
        data: [
          { maKey: '09002 ', tenGiaTri: 'Bổ nhiệm ' },
          { maKey: '08001', tenGiaTri: 'Không phải loại QĐ' },
          { maKey: '09001', tenGiaTri: 'Điều chuyển' },
          { maKey: '09003', tenGiaTri: ' ' },
          null,
          { maKey: '09002', tenGiaTri: 'Bổ nhiệm' },
        ],
      },
    },
  });
  expect(await api.decisionTypes()).toEqual([
    { code: '09001', name: 'Điều chuyển' },
    { code: '09002', name: 'Bổ nhiệm' },
  ]);
  expect(query).toHaveBeenCalledWith(
    expect.objectContaining({ variables: { phanLoai: '09' }, fetchPolicy: 'no-cache' }),
  );
});
it('does not replace a failed master request with static decision types', async () => {
  query.mockResolvedValue({
    data: { danhSachMasterCode: { isResults: false, message: 'Offline', data: [] } },
  });
  await expect(api.decisionTypes()).rejects.toThrow('Offline');
});
it('validates the reused master operation against the backend schema', async () => {
  const { readFileSync } = await import('node:fs');
  const { buildSchema, validate } = await import('graphql');
  const { MASTER_CODES } = await import('@/graphql/employee/employee.documents');
  const schema = buildSchema(readFileSync('docs/recruitment-schema.graphql', 'utf8'), {
    assumeValid: true,
    assumeValidSDL: true,
  });
  expect(validate(schema, MASTER_CODES).map((error) => error.message)).toEqual([]);
});
