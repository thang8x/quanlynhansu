import type { DocumentNode } from 'graphql';
import { apolloClient } from '@/services/graphql/apollo';
import {
  EMPLOYEE_LIST,
  EMPLOYEE_DETAIL,
  MASTER_CODES,
  EMPLOYEE_CODE,
  CREATE_EMPLOYEE,
  UPDATE_EMPLOYEE,
  EMPLOYEE_EXPERIENCE,
  EMPLOYEE_RELATIONS,
  EMPLOYEE_TRAINING,
} from '@/graphql/employee/employee.documents';
import {
  mapEmployeeFormToInput,
  type EmployeeDto,
  type EmployeeResponse,
  type MasterCode,
} from '@/types/employee.type';
import type { HrRecord } from '@/types/common';
import {
  mapEmployeeHistoryToInput,
  type EmployeeHistory,
  type EmployeeExperience,
  type EmployeeRelation,
  type EmployeeTraining,
} from '@/types/employee-history';
function check<T>(result: EmployeeResponse<T> | undefined): EmployeeResponse<T> {
  if (result?.isResults !== true)
    throw new Error(result?.message || 'Không thể tải hoặc lưu thông tin nhân viên.');
  return result;
}
async function query<T>(document: DocumentNode, field: string, variables = {}): Promise<T> {
  const response = await apolloClient.query<Record<string, EmployeeResponse<T>>>({
    query: document,
    variables,
    fetchPolicy: 'no-cache',
    errorPolicy: 'none',
  });
  const result = check(response.data?.[field]);
  if (result.data == null)
    throw new Error(result.message || 'Máy chủ không trả về dữ liệu hợp lệ.');
  return result.data;
}
async function save(record: HrRecord, edit: boolean, history?: EmployeeHistory) {
  const field = edit ? 'suaNhanVien' : 'themNhanVien';
  const response = await apolloClient.mutate<Record<string, EmployeeResponse<never>>>({
    mutation: edit ? UPDATE_EMPLOYEE : CREATE_EMPLOYEE,
    variables: {
      input: {
        ...mapEmployeeFormToInput(record),
        ...(history ? mapEmployeeHistoryToInput(history) : {}),
      },
    },
    errorPolicy: 'none',
  });
  return check(response.data?.[field]);
}
export const employeeService = {
  list: (keyword: string | null) =>
    query<EmployeeDto[]>(EMPLOYEE_LIST, 'danhSachNhanVien', { keyword: keyword?.trim() || null }),
  getEmployeeDetail: (maNhanVien: string) =>
    query<EmployeeDto>(EMPLOYEE_DETAIL, 'thongTinNhanVien', { maNhanVien }),
  getEmployeeProfile: async (maNhanVien: string) => {
    const [detail, kinhNghiem, quanHe, quaTrinhDaoTao] = await Promise.all([
      query<EmployeeDto>(EMPLOYEE_DETAIL, 'thongTinNhanVien', { maNhanVien }),
      query<EmployeeExperience[]>(EMPLOYEE_EXPERIENCE, 'danhSachNhanVienKinhNghiem', {
        maNhanVien,
      }),
      query<EmployeeRelation[]>(EMPLOYEE_RELATIONS, 'danhSachNhanVienQuanHe', { maNhanVien }),
      query<EmployeeTraining[]>(EMPLOYEE_TRAINING, 'danhSachNhanVienQuaTrinhDaoTao', {
        maNhanVien,
      }),
    ]);
    return { detail, history: { kinhNghiem, quanHe, quaTrinhDaoTao } };
  },
  masterCodes: (phanLoai: string) =>
    query<MasterCode[]>(MASTER_CODES, 'danhSachMasterCode', { phanLoai }),
  generateCode: () => query<string>(EMPLOYEE_CODE, 'phatSinhMaNhanVien'),
  create: (record: HrRecord, history?: EmployeeHistory) =>
    save({ ...record, status: '1', endDate: '' }, false, history),
  update: (record: HrRecord, history?: EmployeeHistory) => save(record, true, history),
};
