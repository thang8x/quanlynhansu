import { getApiErrorMessage, getErrorMessage } from '@/utils/error-message';
import type { DocumentNode } from 'graphql';
import { employeeService } from './employee.service';
import { recruitmentService } from './recruitment.service';
import { apolloClient } from '@/services/graphql/apollo';
import {
  CONTRACT_LIST,
  CONTRACT_EMPLOYEES,
  CONTRACT_STATISTICS,
  CONTRACT_DASHBOARD,
  CONTRACT_EMPLOYEE_PAGE,
  CHECK_EMPLOYEE_INSURANCE,
  GENERATE_CONTRACT_NUMBER,
  ALLOWANCE_CATALOG,
  CONTRACT_DETAIL,
  EMPLOYEE_CONTRACT_HISTORY,
  CONTRACT_EXPIRY,
  CREATE_CONTRACT,
  CHANGE_CONTRACT_STATUS,
  DEPARTMENT_ALLOWANCES,
  UPDATE_CONTRACT,
} from '@/graphql/queries/contracts';
import {
  buildCreateContractInput,
  buildProbationContractInput,
  buildUpdateContractInput,
  ContractApiError,
} from '@/utils/contract-api';
import type {
  ContractDto,
  ContractEmployeeRow,
  ContractStatistics,
  ContractDashboardStatistics,
  EmployeeContract,
  AllowanceCatalogItem,
  ContractListInput,
  PageResult,
  ExpiringContract,
  CreateContractInput,
  ContractMutationResult,
  DepartmentAllowanceItem,
  UpdateContractInput,
} from '@/types/contract-api';

async function query<T>(document: DocumentNode, field: string, variables = {}): Promise<T> {
  const response = await apolloClient.query<Record<string, T>>({
    query: document,
    variables,
    fetchPolicy: 'no-cache',
    errorPolicy: 'none',
  });
  const result = response.data?.[field];
  if (result == null)
    throw new ContractApiError(
      field === 'thongTinHopDong'
        ? getErrorMessage('HOPDONG_NOT_FOUND')
        : 'Máy chủ không trả về dữ liệu hợp đồng.',
    );
  return result;
}
// Keep schema incompatibility separate from connection/authentication failures.
async function workspaceQuery<T>(
  document: DocumentNode,
  field: string,
  variables = {},
): Promise<T> {
  try {
    return await query<T>(document, field, variables);
  } catch (error) {
    const details = error as {
      graphQLErrors?: { message?: string }[];
      networkError?: { result?: { errors?: { message?: string }[] } };
    } | null;
    const errors = [
      ...(details?.graphQLErrors || []),
      ...(details?.networkError?.result?.errors || []),
    ];
    if (
      errors.some((item) => {
        const message = item.message || '';
        return (
          (message.includes(field) || (field === 'thongKeHopDong' && message.includes('HopDongStatistics'))) &&
          /does not exist|cannot query field|unknown field/i.test(message)
        );
      })
    )
      throw new ContractApiError('HOPDONG_API_UNAVAILABLE');
    throw error;
  }
}
async function mutate<T>(
  document: DocumentNode,
  field: string,
  input: object,
): Promise<ContractMutationResult<T>> {
  const response = await apolloClient.mutate<Record<string, ContractMutationResult<T>>>({
    mutation: document,
    variables: { input },
    errorPolicy: 'none',
  });
  const result = response.data?.[field];
  if (!result) throw new ContractApiError('Máy chủ không trả về kết quả hợp đồng.');
  return {
    ...result,
    message: result.success
      ? result.message || 'Thao tác thành công.'
      : getApiErrorMessage(result.message),
  };
}
export const contractService = {
  async hasInsuranceRecord(maNV: string): Promise<boolean> {
    const result = await query<{ isResults: boolean; message?: string; data?: boolean | null }>(
      CHECK_EMPLOYEE_INSURANCE,
      'kiemTraHoSoBHXH',
      { maNV: maNV.trim() },
    );
    if (result.isResults !== true || typeof result.data !== 'boolean')
      throw new ContractApiError(result.message || 'Không thể kiểm tra hồ sơ BHXH.');
    return result.data;
  },
  async generateContractNumber(
    maLoaiHopDong: string,
    ngayKyHopDong: Date | string,
  ): Promise<string> {
    const number = await query<string>(GENERATE_CONTRACT_NUMBER, 'taoSoHopDongLaoDong', {
      maLoaiHopDong,
      ngayKyHopDong,
    });
    if (typeof number !== 'string' || !number.trim())
      throw new ContractApiError(getErrorMessage('HOPDONG_CREATE_FAILED'));
    return number.trim();
  },
  generateProbationContractNumber(): Promise<string> {
    const today = new Date();
    const formattedDate = today.toISOString().split('T')[0];
    // The API derives the numbering year from the signing date.
    return contractService.generateContractNumber('07001', formattedDate);
  },
  async getAllowanceCatalog(): Promise<AllowanceCatalogItem[]> {
    const result = await query<{
      isResults: boolean;
      message?: string;
      data?: AllowanceCatalogItem[];
    }>(ALLOWANCE_CATALOG, 'danhSachDanhMucPhuCap');
    if (!result.isResults)
      throw new ContractApiError(result.message || 'Không thể tải danh mục phụ cấp.');
    return result.data || [];
  },
  async getDepartmentAllowances(
    maBoPhan: string | null = null,
  ): Promise<DepartmentAllowanceItem[]> {
    const result = await query<{
      isResults: boolean;
      message?: string;
      data?: DepartmentAllowanceItem[];
    }>(DEPARTMENT_ALLOWANCES, 'timKiemPhuCapTheoBoPhan', {
      maBoPhan: maBoPhan?.trim() || null,
    });
    if (!result.isResults)
      throw new ContractApiError(result.message || 'Không thể tải phụ cấp theo bộ phận.');
    return (result.data || []).filter((item) => item.isActive !== false);
  },
  async getCatalogs(maBoPhan: string | null = null) {
    const [types, organization] = await Promise.all([
      employeeService.masterCodes('07'),
      recruitmentService.getCatalogs(maBoPhan),
    ]);
    return {
      types: types.map((item) => ({ value: item.maKey, label: item.tenGiaTri })),
      ...organization,
    };
  },
  getEmployees: (input: ContractListInput) =>
    workspaceQuery<PageResult<ContractEmployeeRow>>(CONTRACT_EMPLOYEES, 'danhSachNhanVienHopDong', {
      input,
    }),
  getDashboardStatistics: () => workspaceQuery<ContractDashboardStatistics>(CONTRACT_DASHBOARD, 'thongKeHopDong'),
  getStatistics: () => workspaceQuery<ContractStatistics>(CONTRACT_STATISTICS, 'thongKeHopDong'),
  getEmployeeContracts: (maNhanVien: string, pageIndex = 1, pageSize = 10) =>
    workspaceQuery<PageResult<ContractDto>>(CONTRACT_EMPLOYEE_PAGE, 'hopDongTheoNhanVien', {
      maNhanVien: maNhanVien.trim(),
      pageIndex,
      pageSize,
    }),
  getList: (input: ContractListInput) =>
    query<PageResult<ContractDto>>(CONTRACT_LIST, 'danhSachHopDong', { input }),
  async getById(id: string): Promise<ContractDto> {
    const contract = await query<ContractDto>(CONTRACT_DETAIL, 'thongTinHopDong', { id });
    if (!contract.phuCaps?.some((row) => !row.tenPhuCap?.trim())) return contract;

    // Older contract records may contain only allowance codes.
    // Catalog lookup is optional: its failure must not hide the contract details.
    let catalog: AllowanceCatalogItem[];
    try {
      catalog = await contractService.getAllowanceCatalog();
    } catch {
      return contract;
    }
    const names = new Map(catalog.map((item) => [item.maPhuCap.trim(), item.tenPhuCap]));
    return {
      ...contract,
      phuCaps: contract.phuCaps.map((row) => ({
        ...row,
        tenPhuCap: row.tenPhuCap?.trim() || names.get(row.maPhuCap.trim())?.trim() || undefined,
      })),
    };
  },
  getEmployeeHistory: (maNhanVien: string) =>
    query<EmployeeContract[]>(EMPLOYEE_CONTRACT_HISTORY, 'lichSuHopDongLaoDong', { maNhanVien }),
  getExpiringContracts: () =>
    query<{ totalRecords: number; items: ExpiringContract[] }>(
      CONTRACT_EXPIRY,
      'kiemTraThoiHanHopDong',
    ),
  create: (input: CreateContractInput) =>
    mutate<Pick<ContractDto, 'id' | 'maNhanVien' | 'soHopDongLaoDong' | 'trangThaiHopDong'>>(
      CREATE_CONTRACT,
      'createHopDong',
      buildCreateContractInput(input),
    ),
  changeStatus: (id: string, trangThaiMoi: string, ghiChu?: string) =>
    mutate<Pick<ContractDto, 'id' | 'trangThaiHopDong'>>(
      CHANGE_CONTRACT_STATUS,
      'chuyenTrangThaiHopDong',
      { id, trangThaiMoi: trangThaiMoi.trim(), ghiChu: ghiChu?.trim() || undefined },
    ),
  update: (input: UpdateContractInput) =>
    mutate<Pick<ContractDto, 'id' | 'trangThaiHopDong'>>(
      UPDATE_CONTRACT,
      'suaHopDong',
      buildUpdateContractInput(input),
    ),
  async createProbationFromRecruitment(input: CreateContractInput, recruitmentId: string) {
    const record = await recruitmentService.getDetail(recruitmentId);
    return contractService.create(buildProbationContractInput(input, record));
  },
};
