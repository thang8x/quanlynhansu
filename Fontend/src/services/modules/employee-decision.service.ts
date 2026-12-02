import { computed, ref } from 'vue';
import type { DocumentNode } from 'graphql';
import { apolloClient } from '@/services/graphql/apollo';
import { decisionDirectoryService } from './decision-directory.service';
import * as documents from '@/graphql/decisions/decision.documents';
import type {
  DecisionActor,
  EmployeeDecision,
  EmployeeDecisionChange,
  DecisionStatus,
} from '@/types/employee-decision';
import type {
  DecisionApiDto,
  DecisionSalaryComponent,
  DecisionSalaryDto,
  DecisionSalaryInput,
} from '@/types/decision-api';
import { clone, decisionToday } from '@/modules/employee-decisions/decision-domain';
const records = ref<EmployeeDecision[]>([]),
  loading = ref(false),
  error = ref('');
let listSequence = 0;
const detailRequests = new Map<string, number>();
const statusMap: Record<string, DecisionStatus> = {
  '01': 'Draft',
  '02': 'PendingHR',
  '03': 'Returned',
  '04': 'PendingIssue',
  '05': 'Issued',
  '99': 'Cancelled',
};
const date = (value?: string | null) => value?.slice(0, 10) || '';
export function mapDecision(dto: DecisionApiDto): EmployeeDecision {
  if (!statusMap[dto.trangThai])
    throw new Error('Trạng thái quyết định chưa được hỗ trợ: ' + dto.trangThai);
  const changes: EmployeeDecisionChange[] = (dto.nhanViens || []).map((employee) => {
    const job = employee.boNhiems[0];
    const before = {
      department: employee.tenBoPhan || employee.maBoPhan || '',
      position: employee.tenChucVu || employee.maChucVu || '',
      departmentCode: employee.maBoPhan,
      positionCode: employee.maChucVu,
      hasPercentage: employee.luongs.some((row) => row.cachTinhCu === 'TY_LE'),
      insuranceCodes: employee.luongs
        .filter((row) => row.tinhDongBHXH)
        .map((row) => row.maThanhPhanLuong || row.thanhPhanLuongId),
      components: Object.fromEntries(
        employee.luongs
          .filter((row) => row.cachTinhCu === 'CO_DINH')
          .map((row) => [row.maThanhPhanLuong || row.thanhPhanLuongId, row.giaTriCu]),
      ),
    };
    const after = {
      department: job?.tenBoPhanMoi || job?.maBoPhanMoi || before.department,
      position: job ? job.tenChucVuMoi || job.maChucVuMoi || '' : before.position,
      departmentCode: job?.maBoPhanMoi || before.departmentCode,
      positionCode: job ? job.maChucVuMoi || '' : before.positionCode,
      hasPercentage: employee.luongs.some((row) => row.cachTinhMoi === 'TY_LE'),
      insuranceCodes: employee.luongs
        .filter((row) => row.tinhDongBHXH)
        .map((row) => row.maThanhPhanLuong || row.thanhPhanLuongId),
      components: Object.fromEntries(
        employee.luongs
          .filter((row) => row.cachTinhMoi === 'CO_DINH')
          .map((row) => [row.maThanhPhanLuong || row.thanhPhanLuongId, row.giaTriMoi]),
      ),
    };
    return {
      employeeId: employee.maNhanVien,
      sourceType: employee.nguonDoiTuong,
      exceptionReason: employee.lyDoNgoaiLe,
      jobChangeType: job?.loaiBienDong,
      before,
      after,
      effectiveDate: date(job?.ngayHieuLuc) || date(dto.ngayHieuLuc),
      employee: {
        id: employee.maNhanVien,
        name: employee.hoTen,
        contract: '',
        state: '',
        salaryLoaded: employee.luongs.length > 0,
        snapshot: clone(before),
      },
      appointmentDetails: clone(employee.boNhiems),
      salaryDetails: clone(employee.luongs),
    };
  });
  return {
    id: dto.id,
    code: dto.soQuyetDinh || '',
    typeCode: dto.loaiQuyetDinh.trim(),
    types: [dto.tenLoaiQuyetDinh || dto.loaiQuyetDinh],
    title: dto.tieuDe,
    date: date(dto.ngayQuyetDinh),
    effectiveDate: date(dto.ngayHieuLuc),
    reason: dto.lyDo || '',
    content: dto.ghiChu || '',
    creatorId: dto.createdBy,
    creator: dto.nguoiDeXuat || dto.createdBy,
    status: statusMap[dto.trangThai],
    apiStatus: dto.trangThai,
    rowVersion: dto.rowVersion,
    employeeCount: dto.soNhanVien,
    detailLoaded: Array.isArray(dto.nhanViens),
    revision: 0,
    scope:
      dto.phamViApDung === 'ALL'
        ? 'hotel'
        : dto.phamViApDung === 'EMPLOYEE'
          ? 'employees'
          : 'departments',
    selectionMethod: dto.cachXacDinhDoiTuong,
    departments: [
      ...new Set(
        dto.boPhans?.map((row) => row.tenBoPhan || row.maBoPhan || '') ||
          changes.map((row) => row.before.department),
      ),
    ],
    positions: [],
    contractType: '',
    employeeState: '',
    changes,
    approvals: [],
    attachments: [],
    events: [
      { at: dto.createdAt, actor: dto.createdBy, action: 'create', comment: 'Tạo quyết định' },
      ...(dto.updatedAt
        ? [
            {
              at: dto.updatedAt,
              actor: dto.updatedBy || '',
              action: 'update',
              comment: 'Cập nhật gần nhất',
            },
          ]
        : []),
    ],
    ...(dto.ngayBanHanh
      ? {
          issueDate: date(dto.ngayBanHanh),
          signer: dto.nguoiBanHanh,
          officialCode: dto.soQuyetDinh,
        }
      : {}),
  };
}
function upsert(doc: EmployeeDecision) {
  const index = records.value.findIndex((row) => row.id === doc.id);
  if (index < 0) records.value.unshift(doc);
  else records.value[index] = doc;
  return clone(doc);
}
async function read<T>(document: DocumentNode, field: string, variables = {}): Promise<T> {
  const response = await apolloClient.query<
    Record<string, { isResults: boolean; message?: string; data: T }>
  >({ query: document, variables, fetchPolicy: 'no-cache', errorPolicy: 'none' });
  const result = response.data?.[field];
  if (!result?.isResults || result.data == null)
    throw new Error(result?.message || 'QDNS_INTERNAL_ERROR');
  return result.data;
}
async function write(document: DocumentNode, field: string, input: object) {
  const response = await apolloClient.mutate<
    Record<string, { isResults: boolean; message?: string; data: DecisionApiDto }>
  >({ mutation: document, variables: { input }, errorPolicy: 'none' });
  const result = response.data?.[field];
  if (!result?.isResults || result.data == null)
    throw new Error(result?.message || 'QDNS_INTERNAL_ERROR');
  ++listSequence;
  detailRequests.set(result.data.id, (detailRequests.get(result.data.id) || 0) + 1);
  loading.value = false;
  return upsert(mapDecision(result.data));
}
export function salaryInput(row: DecisionSalaryInput): DecisionSalaryInput {
  return {
    thanhPhanLuongId: row.thanhPhanLuongId,
    giaTriCu: row.giaTriCu,
    cachTinhCu: row.cachTinhCu,
    donViGiaTriCu: row.donViGiaTriCu,
    mucTinhHangMucCuId: row.mucTinhHangMucCuId || null,
    giaTriMoi: row.giaTriMoi,
    cachTinhMoi: row.cachTinhMoi,
    donViGiaTriMoi: row.donViGiaTriMoi,
    mucTinhHangMucMoiId: row.mucTinhHangMucMoiId || null,
    phuongThuc: row.phuongThuc || null,
    tyLeDieuChinh: row.tyLeDieuChinh ?? null,
    nguonGiaTri: row.nguonGiaTri || null,
    lyDoDieuChinh: row.lyDoDieuChinh || null,
    ngayBatDau: date(row.ngayBatDau),
    ngayKetThuc: date(row.ngayKetThuc) || null,
  };
}
export async function buildDecisionInput(doc: EmployeeDecision) {
  const departments = await decisionDirectoryService.departments();
  const positions = new Map<
    string,
    Awaited<ReturnType<typeof decisionDirectoryService.positions>>
  >();
  const nhanViens = [];
  for (const change of doc.changes) {
    const sameDepartment = change.after.department === change.before.department;
    const departmentMatches = departments.filter((item) => item.name === change.after.department);
    const departmentCode =
      sameDepartment && change.before.departmentCode
        ? change.before.departmentCode
        : departmentMatches.length === 1
          ? departmentMatches[0].code
          : '';
    const changed =
      change.before.department !== change.after.department ||
      change.before.position !== change.after.position;
    const appointments = clone(change.appointmentDetails || []);
    if (changed || appointments.length || change.jobChangeType) {
      if (!departmentCode) throw new Error(change.employeeId + ': chọn bộ phận đích hợp lệ.');
      if (!positions.has(departmentCode))
        positions.set(departmentCode, await decisionDirectoryService.positions(departmentCode));
      const matches = positions
        .get(departmentCode)!
        .filter((item) => item.name === change.after.position);
      const positionCode = matches.length === 1 ? matches[0].code : '';
      const dismiss =
        change.jobChangeType === 'M' ||
        (appointments[0]?.loaiBienDong === 'M' && !change.after.position);
      if (!positionCode && !dismiss)
        throw new Error(change.employeeId + ': chức danh không thuộc bộ phận đích.');
      const next = {
        maBoPhanMoi: departmentCode,
        maChucVuMoi: dismiss ? null : positionCode || null,
        loaiBienDong: change.jobChangeType || (dismiss ? 'M' : sameDepartment ? 'B' : 'D'),
        ngayHieuLuc: change.effectiveDate,
        lyDo: appointments[0]?.lyDo || null,
      };
      if (appointments.length) Object.assign(appointments[0], next);
      else appointments.push({ id: '', ...next });
    }
    nhanViens.push({
      maNhanVien: change.employeeId,
      nguonDoiTuong:
        change.sourceType || doc.selectionMethod || (doc.scope === 'departments' ? 'B' : 'N'),
      lyDoNgoaiLe: change.exceptionReason || null,
      boNhiems: appointments.map((row) => ({
        maBoPhanMoi: row.maBoPhanMoi || null,
        maChucVuMoi: row.maChucVuMoi || null,
        loaiBienDong: row.loaiBienDong,
        ngayHieuLuc: date(row.ngayHieuLuc),
        lyDo: row.lyDo || null,
      })),
      luongs: (change.salaryDetails || []).map(salaryInput),
    });
  }
  return {
    soQuyetDinh: doc.code.trim() || null,
    loaiQuyetDinh: doc.typeCode,
    phamViApDung:
      doc.scope === 'hotel' ? 'ALL' : doc.scope === 'employees' ? 'EMPLOYEE' : 'DEPARTMENT',
    cachXacDinhDoiTuong: doc.selectionMethod || (doc.scope === 'departments' ? 'B' : 'N'),
    ngayQuyetDinh: doc.date,
    ngayHieuLuc: doc.effectiveDate,
    tieuDe: doc.title.trim(),
    lyDo: doc.reason.trim() || null,
    ghiChu: doc.content.trim() || null,
    nhanViens,
  };
}
export const employeeDecisionService = {
  records: computed(() => records.value),
  loading,
  error,
  get employees() {
    return [
      ...new Map(
        records.value
          .flatMap((row) => row.changes)
          .flatMap((row) => (row.employee ? [row.employee] : []))
          .map((row) => [row.id, row]),
      ).values(),
    ];
  },
  async loadList() {
    const request = ++listSequence;
    loading.value = true;
    error.value = '';
    try {
      const rows: EmployeeDecision[] = [],
        seen = new Set<string>();
      let page = 1,
        total: number | undefined;
      do {
        const result = await read<{
          items: DecisionApiDto[];
          totalRecords: number;
          pageIndex: number;
        }>(documents.DECISION_LIST, 'danhSachQuyetDinhNhanSu', {
          pageIndex: page++,
          pageSize: 100,
        });
        if (request !== listSequence) return;
        if (!result.items.length && rows.length < result.totalRecords)
          throw new Error('Danh sách quyết định đã thay đổi. Vui lòng tải lại.');
        if (
          !Number.isInteger(result.totalRecords) ||
          result.totalRecords < 0 ||
          result.pageIndex !== page - 1 ||
          (total !== undefined && total !== result.totalRecords)
        )
          throw new Error('Danh sách quyết định đã thay đổi. Vui lòng tải lại.');
        for (const item of result.items) {
          if (seen.has(item.id))
            throw new Error('Danh sách quyết định đã thay đổi. Vui lòng tải lại.');
          seen.add(item.id);
        }
        rows.push(
          ...result.items.map((dto) => {
            const cached = records.value.find(
              (row) => row.id === dto.id && row.rowVersion === dto.rowVersion && row.detailLoaded,
            );
            return cached || mapDecision(dto);
          }),
        );
        total = result.totalRecords;
        if (rows.length > result.totalRecords)
          throw new Error('Danh sách quyết định đã thay đổi. Vui lòng tải lại.');
      } while (rows.length < total);
      if (request === listSequence) records.value = rows;
    } catch (cause) {
      if (request === listSequence)
        error.value = cause instanceof Error ? cause.message : 'Không tải được quyết định.';
      throw cause;
    } finally {
      if (request === listSequence) loading.value = false;
    }
  },
  async get(id: string) {
    const request = (detailRequests.get(id) || 0) + 1;
    detailRequests.set(id, request);
    const dto = await read<DecisionApiDto>(documents.DECISION_GET, 'thongTinQuyetDinhNhanSu', {
      id,
    });
    if (detailRequests.get(id) !== request) {
      const cached = records.value.find((row) => row.id === id);
      if (cached) return clone(cached);
    }
    return upsert(mapDecision(dto));
  },
  newDraft(actor: DecisionActor): EmployeeDecision {
    return {
      id: '',
      code: '',
      title: '',
      types: [],
      date: decisionToday(),
      effectiveDate: decisionToday(),
      reason: '',
      content: '',
      creatorId: actor.id,
      creator: actor.name,
      status: 'Draft',
      apiStatus: '01',
      scope: 'departments',
      departments: [],
      positions: [],
      contractType: '',
      employeeState: '',
      changes: [],
      approvals: [],
      attachments: [],
      events: [],
      revision: 0,
      detailLoaded: true,
    };
  },
  async saveDraft(doc: EmployeeDecision, _actor?: DecisionActor) {
    const input = await buildDecisionInput(doc);
    if (doc.id && !doc.rowVersion)
      throw new Error('Thiếu RowVersion. Vui lòng tải lại quyết định.');
    return doc.id
      ? write(documents.DECISION_UPDATE, 'capNhatQuyetDinhNhanSu', {
          ...input,
          id: doc.id,
          rowVersion: doc.rowVersion,
        })
      : write(documents.DECISION_CREATE, 'taoQuyetDinhNhanSu', input);
  },
  async remove(id: string, version: string, _actor?: DecisionActor) {
    return write(documents.DECISION_CANCEL, 'huyQuyetDinhNhanSu', {
      id,
      rowVersion: version,
      trangThai: '99',
    });
  },
  async copy(id: string, actor: DecisionActor) {
    const source = await this.get(id);
    const draft = this.newDraft(actor);
    return this.saveDraft(
      {
        ...source,
        id: '',
        code: '',
        rowVersion: undefined,
        apiStatus: '01',
        status: 'Draft',
        date: draft.date,
        effectiveDate: draft.effectiveDate,
        changes: source.changes.map((row) => ({
          ...row,
          effectiveDate: draft.effectiveDate,
          appointmentDetails: row.appointmentDetails?.map((job) => ({
            ...job,
            ngayHieuLuc: draft.effectiveDate,
          })),
          salaryDetails: row.salaryDetails?.map((salary) => ({
            ...salary,
            ngayBatDau: draft.effectiveDate,
            ngayKetThuc: null,
          })),
        })),
      },
      actor,
    );
  },
  async transition(
    id: string,
    version: string,
    action: 'submit' | 'approve' | 'return' | 'reject',
    _actor?: DecisionActor,
    _comment?: string,
  ) {
    return write(documents.DECISION_STATUS, 'capNhatTrangThaiQuyetDinhNhanSu', {
      id,
      rowVersion: version,
      trangThai: { submit: '02', approve: '04', return: '03', reject: '99' }[action],
    });
  },
  async issue(id: string, version: string, _actor?: DecisionActor, _input?: unknown) {
    return write(documents.DECISION_STATUS, 'capNhatTrangThaiQuyetDinhNhanSu', {
      id,
      rowVersion: version,
      trangThai: '05',
    });
  },
  employeeSnapshot(id: string) {
    const employee = this.employees.find((row) => row.id === id);
    if (!employee) throw new Error('Không có dữ liệu nhân viên.');
    return clone(employee.snapshot);
  },
  salaryComponents: () =>
    read<DecisionSalaryComponent[]>(
      documents.DECISION_SALARY_COMPONENTS,
      'danhMucThanhPhanLuongQuyetDinh',
    ),
  salarySnapshot: (maNhanVien: string, ngayHieuLuc: string) =>
    read<DecisionSalaryDto[]>(documents.DECISION_SALARY_SNAPSHOT, 'luongNhanVienQuyetDinh', {
      maNhanVien,
      ngayHieuLuc,
    }),
};
