import { beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { buildSchema, validate } from 'graphql';
const api = vi.hoisted(() => ({ query: vi.fn(), mutate: vi.fn() }));
const directory = vi.hoisted(() => ({ departments: vi.fn(), positions: vi.fn() }));
vi.mock('@/services/graphql/apollo', () => ({ apolloClient: api }));
vi.mock('@/services/modules/decision-directory.service', () => ({
  decisionDirectoryService: directory,
}));
import {
  employeeDecisionService as service,
  buildDecisionInput,
  mapDecision,
  salaryInput,
} from '@/services/modules/employee-decision.service';
import * as documents from '@/graphql/decisions/decision.documents';
import { decisionFixture } from './decision-api.fixtures';
const actor = { id: 'admin', name: 'Admin', role: 'Admin' as const };
const response = (field: string, data: unknown, isResults = true, message = '') => ({
  data: { [field]: { isResults, message, data } },
});
beforeEach(async () => {
  vi.clearAllMocks();
  api.query.mockResolvedValue(
    response('danhSachQuyetDinhNhanSu', { items: [], totalRecords: 0, pageIndex: 1 }),
  );
  await service.loadList();
  directory.departments.mockResolvedValue([
    { code: '01', name: 'Nhân sự' },
    { code: '02', name: 'Kế toán' },
  ]);
  directory.positions.mockImplementation(async (code: string) => [
    { code: code === '02' ? '0002' : '0001', name: code === '02' ? 'Kế toán viên' : 'Chuyên viên' },
  ]);
  api.mutate.mockResolvedValue(response('taoQuyetDinhNhanSu', decisionFixture()));
});
describe('real decision API integration', () => {
  it('maps all six database statuses without a multi-level approval simulation', () => {
    for (const [code, status] of Object.entries({
      '01': 'Draft',
      '02': 'PendingHR',
      '03': 'Returned',
      '04': 'PendingIssue',
      '05': 'Issued',
      '99': 'Cancelled',
    }))
      expect(mapDecision(decisionFixture({ trangThai: code })).status).toBe(status);
  });
  it('loads saved IDs and RowVersion and retains exact bigint strings and detail records', async () => {
    api.query.mockResolvedValue(response('thongTinQuyetDinhNhanSu', decisionFixture()));
    const doc = await service.get('18');
    expect(doc.rowVersion).toBe('0x0000000000000001');
    expect(doc.changes[0].salaryDetails![0].thanhPhanLuongId).toBe('9007199254740993');
    expect(doc.changes[0].after.department).toBe('Kế toán');
    expect(doc.approvals).toEqual([]);
  });
  it('creates a new server draft using whitelisted scalar and bulk detail inputs', async () => {
    const doc = mapDecision(decisionFixture());
    doc.id = '';
    doc.code = '';
    await service.saveDraft(doc, actor);
    const input = api.mutate.mock.calls[0][0].variables.input;
    expect(input).toMatchObject({
      loaiQuyetDinh: '09001',
      soQuyetDinh: null,
      nhanViens: [
        {
          maNhanVien: '000123',
          boNhiems: [{ maBoPhanMoi: '02', maChucVuMoi: '0002' }],
          luongs: [{ thanhPhanLuongId: '9007199254740993', giaTriMoi: 12000000 }],
        },
      ],
    });
    for (const key of ['id', 'rowVersion', 'createdBy', 'createdAt', 'trangThai', 'nguoiDeXuat'])
      expect(input).not.toHaveProperty(key);
    expect(input.nhanViens[0].luongs[0]).not.toHaveProperty('id');
    expect(input.nhanViens[0].luongs[0]).not.toHaveProperty('tenThanhPhanLuong');
  });
  it('updates using the original RowVersion and does not substitute the current cached token', async () => {
    const doc = mapDecision(decisionFixture());
    api.mutate.mockResolvedValue(
      response('capNhatQuyetDinhNhanSu', decisionFixture({ rowVersion: '0x0000000000000002' })),
    );
    await service.saveDraft(doc, actor);
    expect(api.mutate.mock.calls[0][0]).toMatchObject({
      mutation: documents.DECISION_UPDATE,
      variables: { input: { id: '18', rowVersion: '0x0000000000000001' } },
    });
  });
  it('maps submit, return, approve and issue to 02,03,04,05 with explicit concurrency tokens', async () => {
    api.mutate.mockImplementation(async ({ variables }) =>
      response(
        'capNhatTrangThaiQuyetDinhNhanSu',
        decisionFixture({ trangThai: variables.input.trangThai }),
      ),
    );
    for (const [action, status] of [
      ['submit', '02'],
      ['return', '03'],
      ['approve', '04'],
    ] as const) {
      await service.transition('18', '0x0000000000000001', action, actor);
      expect(api.mutate.mock.calls.at(-1)?.[0].variables.input).toEqual({
        id: '18',
        rowVersion: '0x0000000000000001',
        trangThai: status,
      });
    }
    await service.issue('18', '0x0000000000000001', actor);
    expect(api.mutate.mock.calls.at(-1)?.[0].variables.input.trangThai).toBe('05');
  });
  it('cancels without deleting the record or its details', async () => {
    api.mutate.mockResolvedValue(
      response('huyQuyetDinhNhanSu', decisionFixture({ trangThai: '99' })),
    );
    const doc = await service.remove('18', '0x0000000000000001', actor);
    expect(doc.status).toBe('Cancelled');
    expect(doc.changes).toHaveLength(1);
    expect(service.records.value.some((row) => row.id === '18')).toBe(true);
  });
  it('keeps server errors visible and does not update state on failed mutations', async () => {
    api.query.mockResolvedValue(response('thongTinQuyetDinhNhanSu', decisionFixture()));
    const doc = await service.get('18');
    api.mutate.mockResolvedValue(
      response('capNhatQuyetDinhNhanSu', null, false, 'Quyết định đã thay đổi.'),
    );
    await expect(service.saveDraft(doc, actor)).rejects.toThrow('đã thay đổi');
    expect(service.records.value[0].rowVersion).toBe(doc.rowVersion);
  });
  it('rejects a role from a different destination department before writing', async () => {
    const doc = mapDecision(decisionFixture());
    doc.changes[0].after.position = 'Không thuộc bộ phận';
    await expect(buildDecisionInput(doc)).rejects.toThrow('không thuộc');
    expect(api.mutate).not.toHaveBeenCalled();
  });
  it('does not count percentages as VND in the before/after snapshot', () => {
    const dto = decisionFixture();
    dto.nhanViens![0].luongs[0].cachTinhMoi = 'TY_LE';
    dto.nhanViens![0].luongs[0].donViGiaTriMoi = 'P';
    dto.nhanViens![0].luongs[0].giaTriMoi = 15;
    const doc = mapDecision(dto);
    expect(doc.changes[0].after.hasPercentage).toBe(true);
    expect(doc.changes[0].after.components).toEqual({});
  });
  it('supports empty drafts and reloads summaries from every server page', async () => {
    expect(service.newDraft(actor).changes).toEqual([]);
    expect(service.newDraft(actor).id).toBe('');
    api.query
      .mockResolvedValueOnce(
        response('danhSachQuyetDinhNhanSu', {
          items: [decisionFixture({ nhanViens: undefined })],
          totalRecords: 2,
          pageIndex: 1,
        }),
      )
      .mockResolvedValueOnce(
        response('danhSachQuyetDinhNhanSu', {
          items: [decisionFixture({ id: '19', nhanViens: undefined })],
          totalRecords: 2,
          pageIndex: 2,
        }),
      );
    await service.loadList();
    expect(service.records.value).toHaveLength(2);
    expect(service.records.value[0].employeeCount).toBe(1);
  });
  it('preserves advanced salary fields while stripping output fields', () => {
    const row = decisionFixture().nhanViens![0].luongs[0];
    const input = salaryInput({
      ...row,
      mucTinhHangMucMoiId: '123',
      tyLeDieuChinh: 10.125,
      phuongThuc: 'T',
      nguonGiaTri: 'N',
      lyDoDieuChinh: 'Tăng lương',
    });
    expect(input).toMatchObject({
      mucTinhHangMucMoiId: '123',
      tyLeDieuChinh: 10.125,
      phuongThuc: 'T',
      nguonGiaTri: 'N',
      lyDoDieuChinh: 'Tăng lương',
    });
    expect(input).not.toHaveProperty('id');
  });
  it('validates every GraphQL operation against the generated backend schema', () => {
    const schema = buildSchema(readFileSync('docs/decision-api-schema.graphql', 'utf8'), {
      assumeValid: true,
      assumeValidSDL: true,
    });
    for (const [name, document] of Object.entries(documents))
      if (!['DECISION_HEADER', 'DECISION_DETAIL_FIELDS'].includes(name))
        expect(
          validate(schema, document).map((error) => error.message),
          name,
        ).toEqual([]);
  });
});
it('preserves appointment type and supports dismissal without a new position', async () => {
  const doc = mapDecision(decisionFixture());
  doc.changes[0].jobChangeType = 'M';
  doc.changes[0].after.position = '';
  const input = await buildDecisionInput(doc);
  expect(input.nhanViens[0].boNhiems[0]).toMatchObject({ loaiBienDong: 'M', maChucVuMoi: null });
});
it('preserves manual employee scope, source and exception reason on update', async () => {
  const dto = decisionFixture({ phamViApDung: 'EMPLOYEE', cachXacDinhDoiTuong: 'N' });
  dto.nhanViens![0].nguonDoiTuong = 'B';
  dto.nhanViens![0].lyDoNgoaiLe = 'Theo đề nghị đặc biệt';
  const input = await buildDecisionInput(mapDecision(dto));
  expect(input).toMatchObject({
    phamViApDung: 'EMPLOYEE',
    cachXacDinhDoiTuong: 'N',
    nhanViens: [{ nguonDoiTuong: 'B', lyDoNgoaiLe: 'Theo đề nghị đặc biệt' }],
  });
});

it('preserves backend error codes for translation without mutating cached decisions', async () => {
  const doc = mapDecision(decisionFixture());
  const before = [...service.records.value];
  api.mutate.mockResolvedValue(response('capNhatQuyetDinhNhanSu', null, false, 'QDNS_CONFLICT'));
  await expect(service.saveDraft(doc, actor)).rejects.toThrow(/^QDNS_CONFLICT$/);
  expect(service.records.value).toEqual(before);
  api.query.mockResolvedValue(response('danhSachQuyetDinhNhanSu', null, false, 'QDNS_FORBIDDEN'));
  await expect(service.loadList()).rejects.toThrow(/^QDNS_FORBIDDEN$/);
  expect(service.error.value).toBe('QDNS_FORBIDDEN');
});
