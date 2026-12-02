import { gql } from '@apollo/client/core';
import { apolloClient } from '@/services/graphql/apollo';
import type { InsuranceUnit, InsuranceUnitInput } from './insurance-units';

const fields = gql`
  fragment InsuranceUnitFields on BHXHDonViDto {
    id
    maDonVi
    tenDonVi
    capDonVi
    idDonViCha
    tenTinhThanh
    diaChi
    dienThoai
    email
    maCoQuanBHXH
    maDinhDanhLienThong
    ngayHieuLuc
    ngayHetHieuLuc
    ngayDongBo
    ngayTao
    ngayCapNhat
    nguonDuLieu
    trangThai
  }
`;

const list = gql`
  query InsuranceUnitList($pageIndex: Int!, $pageSize: Int!) {
    danhSachBHXHDonVi(pageIndex: $pageIndex, pageSize: $pageSize) {
      isResults
      message
      data {
        totalPages
        items {
          ...InsuranceUnitFields
        }
      }
    }
  }
  ${fields}
`;

const create = gql`
  mutation InsuranceUnitCreate($input: BHXHDonViInput!) {
    createBHXHDonVi(input: $input) {
      isResults
      message
      data {
        ...InsuranceUnitFields
      }
    }
  }
  ${fields}
`;

const update = gql`
  mutation InsuranceUnitUpdate($id: Long!, $input: BHXHDonViInput!) {
    updateBHXHDonVi(id: $id, input: $input) {
      isResults
      message
      data {
        ...InsuranceUnitFields
      }
    }
  }
  ${fields}
`;

const remove = gql`
  mutation InsuranceUnitDelete($id: Long!) {
    deleteBHXHDonVi(id: $id) {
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

interface UnitPage {
  totalPages: number;
  items: InsuranceUnit[];
}

const errors: Record<string, string> = {
  BHXH_DON_VI_NOT_FOUND: 'Đơn vị BHXH không còn tồn tại.',
  BHXH_DON_VI_ALREADY_EXISTS: 'Mã đơn vị hoặc mã định danh đã được sử dụng.',
  INVALID_INPUT: 'Dữ liệu đơn vị BHXH không hợp lệ.',
  REFERENCE_CONFLICT:
    'Đơn vị đang được tham chiếu. Hãy kiểm tra các đơn vị trực thuộc và hồ sơ liên quan.',
};

class InsuranceUnitError extends Error {}

export function unitError(cause: unknown, fallback: string) {
  return cause instanceof InsuranceUnitError ? cause.message : fallback;
}

function unwrap<T>(result: Result<T> | undefined, fallback: string): T {
  if (!result?.isResults || result.data == null)
    throw new InsuranceUnitError(errors[result?.message ?? ''] ?? fallback);
  return result.data;
}

export async function listInsuranceUnits(signal: AbortSignal) {
  const units: InsuranceUnit[] = [];
  let pageIndex = 1;
  let totalPages: number;
  do {
    const { data } = await apolloClient.query<{ danhSachBHXHDonVi: Result<UnitPage> }>({
      query: list,
      variables: { pageIndex, pageSize: 200 },
      fetchPolicy: 'no-cache',
      context: { fetchOptions: { signal }, queryDeduplication: false },
    });
    const page = unwrap(data?.danhSachBHXHDonVi, 'Không thể tải danh sách đơn vị BHXH.');
    units.push(...page.items);
    totalPages = page.totalPages;
    pageIndex++;
  } while (pageIndex <= totalPages && !signal.aborted);
  return units;
}

export async function saveInsuranceUnit(input: InsuranceUnitInput, id?: number) {
  const { data } = await apolloClient.mutate<{
    createBHXHDonVi?: Result<InsuranceUnit>;
    updateBHXHDonVi?: Result<InsuranceUnit>;
  }>({
    mutation: id === undefined ? create : update,
    variables: id === undefined ? { input } : { id, input },
  });
  return unwrap(
    id === undefined ? data?.createBHXHDonVi : data?.updateBHXHDonVi,
    'Không thể lưu đơn vị BHXH.',
  );
}

export async function deleteInsuranceUnit(id: number) {
  const { data } = await apolloClient.mutate<{ deleteBHXHDonVi: Result<boolean> }>({
    mutation: remove,
    variables: { id },
  });
  const fallback = 'Không thể xóa đơn vị BHXH.';
  if (!unwrap(data?.deleteBHXHDonVi, fallback)) throw new InsuranceUnitError(fallback);
}
