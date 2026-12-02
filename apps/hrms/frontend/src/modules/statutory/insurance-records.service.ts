import { gql } from '@apollo/client/core';
import { downloadReportFile } from '@/services/api/report-download';
import { apolloClient } from '@/services/graphql/apollo';
import { invalidBook, type DeclarationInput, type InsuranceRecord } from './insurance-records';

const list = gql`
  query InsuranceRecords($pageIndex: Int!, $pageSize: Int!) {
    danhSachHoSoBHXH(pageIndex: $pageIndex, pageSize: $pageSize) {
      isResults
      message
      data {
        pageIndex
        pageSize
        totalRecords
        items {
          maNV
          hoTen
          gioiTinh
          ngaySinh
          maBoPhan
          tenBoPhan
          maChucVu
          tenChucVu
          soDienThoai
          diaChiThuongTru
          diaChiLienHe
          dangKyLanDau
          soSoBHXH
          maSoThueCaNhan
          maTheBHYT
          maNoiKhamChuaBenh
          tenNoiKhamChuaBenh
          ngayThamGiaCoQuan
          coQuanCapBaoHiemXaHoi
          tinhThanhPho
          trangThaiSo
          ngayLapToKhai
          ngayCapSo
          ngayChotSoBHXH
          ngayNghiViec
          soQuyetDinh
          createdAt
          createdBy
          updatedAt
          updatedBy
        }
      }
    }
  }
`;
const create = gql`
  mutation CreateInsuranceDeclaration($maNV: String!, $input: BHXHToKhaiInput!) {
    lapToKhaiBHXH(maNV: $maNV, input: $input) {
      isResults
      message
      data
    }
  }
`;
const update = gql`
  mutation UpdateInsuranceDeclaration($maNV: String!, $input: BHXHToKhaiInput!) {
    capNhatToKhaiBHXH(maNV: $maNV, input: $input) {
      isResults
      message
      data
    }
  }
`;
const issue = gql`
  mutation IssueInsuranceBook($maNV: String!, $ngayCapSo: LocalDate!) {
    capSoBHXH(maNV: $maNV, ngayCapSo: $ngayCapSo) {
      isResults
      message
      data
    }
  }
`;
const close = gql`
  mutation CloseInsuranceBook($maNV: String!, $input: BHXHChotSoInput!) {
    chotSoBHXH(maNV: $maNV, input: $input) {
      isResults
      message
      data
    }
  }
`;
const remove = gql`
  mutation DeleteInsuranceRecord($maNV: String!) {
    xoaHoSoBHXH(maNV: $maNV) {
      isResults
      message
      data
    }
  }
`;

interface Result<T> {
  isResults: boolean;
  message?: string;
  data: T | null;
}
interface RecordPage {
  pageIndex: number;
  pageSize: number;
  totalRecords: number;
  items: InsuranceRecord[];
}

const messages: Readonly<Record<string, string>> = {
  BHXH_HO_SO_NOT_FOUND: 'Hồ sơ BHXH không còn tồn tại.',
  BHXH_EMPLOYEE_NOT_FOUND: 'Không tìm thấy nhân viên đã chọn.',
  BHXH_HO_SO_ALREADY_EXISTS: 'Nhân viên đã có hồ sơ BHXH. Hãy cập nhật hồ sơ hiện có.',
  BHXH_INVALID_SO_SO: invalidBook,
  REFERENCE_CONFLICT: 'Hồ sơ đang được sử dụng nên không thể xóa.',
};

class RecordError extends Error {}
export function recordError(error: unknown, fallback: string) {
  if (error instanceof RecordError) return error.message;
  if (error instanceof Error && Object.hasOwn(messages, error.message))
    return messages[error.message];
  const errors = (error as { graphQLErrors?: { extensions?: { code?: string } }[] } | null)
    ?.graphQLErrors;
  if (
    errors?.some(({ extensions }) =>
      ['AUTH_NOT_AUTHORIZED', 'FORBIDDEN'].includes(extensions?.code ?? ''),
    )
  )
    return 'Bạn không có quyền thực hiện thao tác này.';
  return fallback;
}

export async function listInsuranceRecords(
  pageIndex: number,
  pageSize: number,
  signal?: AbortSignal,
) {
  const { data } = await apolloClient.query<{ danhSachHoSoBHXH: Result<RecordPage> }>({
    query: list,
    variables: { pageIndex, pageSize },
    fetchPolicy: 'no-cache',
    context: signal ? { queryDeduplication: false, fetchOptions: { signal } } : undefined,
  });
  const result = data?.danhSachHoSoBHXH;
  if (!result?.isResults || !result.data)
    throw new RecordError(messages[result?.message ?? ''] || 'Không thể tải danh sách hồ sơ BHXH.');
  return result.data;
}

const scanSize = 200;
async function* recordPages(signal: AbortSignal) {
  let index = 1;
  let totalPages = 1;
  while (index <= totalPages) {
    signal.throwIfAborted();
    const page = await listInsuranceRecords(index++, scanSize, signal);
    totalPages = Math.ceil(page.totalRecords / page.pageSize);
    yield page.items;
  }
}

export async function allInsuranceRecords(signal: AbortSignal) {
  const records = new Map<string, InsuranceRecord>();
  for await (const page of recordPages(signal)) {
    for (const record of page) records.set(record.maNV, record);
  }
  return [...records.values()];
}

export async function findInsuranceRecord(maNV: string, hint: number, signal: AbortSignal) {
  if (hint > 0) {
    const page = await listInsuranceRecords(hint, 20, signal);
    const record = page.items.find((item) => item.maNV === maNV);
    if (record) return record;
  }
  for await (const page of recordPages(signal)) {
    const record = page.find((item) => item.maNV === maNV);
    if (record) return record;
  }
  throw new RecordError(messages.BHXH_HO_SO_NOT_FOUND);
}

async function mutate(
  document: typeof create,
  field: string,
  variables: Record<string, unknown>,
  fallback: string,
) {
  const { data } = await apolloClient.mutate<Record<string, Result<boolean>>>({
    mutation: document,
    variables,
  });
  const result = data?.[field];
  if (!result?.isResults || result.data !== true)
    throw new RecordError(messages[result?.message ?? ''] || fallback);
}

export const saveDeclaration = (maNV: string, input: DeclarationInput, edit: boolean) =>
  mutate(
    edit ? update : create,
    edit ? 'capNhatToKhaiBHXH' : 'lapToKhaiBHXH',
    { maNV, input },
    'Không thể lưu tờ khai BHXH.',
  );

export const issueInsuranceBook = (maNV: string, ngayCapSo: string) =>
  mutate(issue, 'capSoBHXH', { maNV, ngayCapSo }, 'Không thể cấp sổ BHXH.');

export const closeInsuranceBook = (
  maNV: string,
  input: { ngayChotSoBHXH: string; ngayNghiViec: string | null; soQuyetDinh: string | null },
) => mutate(close, 'chotSoBHXH', { maNV, input }, 'Không thể chốt sổ BHXH.');

export const deleteInsuranceRecord = (maNV: string) =>
  mutate(remove, 'xoaHoSoBHXH', { maNV }, 'Không thể xóa hồ sơ BHXH.');

export const getDeclarationPdf = (maNV: string) =>
  downloadReportFile(
    `/api/bhxh/ho-so/${encodeURIComponent(maNV)}/to-khai.pdf`,
    {},
    'pdf',
    `TK1-TS-${maNV}.pdf`,
  );
