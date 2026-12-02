import { gql } from '@apollo/client/core';
import { apolloClient } from '@/services/graphql/apollo';
import {
  invalidEndDateMessage,
  invalidRateMessage,
  type InsuranceRate,
  type InsuranceRateInput,
} from './insurance-rates';

const fields = gql`
  fragment InsuranceRateFields on BHXHCauHinhTyLeDto {
    maCauHinh
    tuNgay
    denNgay
    apDung
    ghiChu
    tyLeDNBHXH
    tyLeDNBHYT
    tyLeDNBHTN
    tyLeNLDBHXH
    tyLeNLDBHYT
    tyLeNLDBHTN
    createdAt
    createdBy
    updatedAt
    updatedBy
  }
`;
const list = gql`
  query InsuranceRateList($apDung: Boolean, $ngay: Date, $pageIndex: Int!, $pageSize: Int!) {
    danhSachBHXHCauHinhTyLe(
      apDung: $apDung
      ngay: $ngay
      pageIndex: $pageIndex
      pageSize: $pageSize
    ) {
      isResults
      message
      data {
        pageIndex
        pageSize
        totalPages
        totalRecords
        items {
          ...InsuranceRateFields
        }
      }
    }
  }
  ${fields}
`;
const detail = gql`
  query InsuranceRateDetail($maCauHinh: Int!) {
    thongTinBHXHCauHinhTyLe(maCauHinh: $maCauHinh) {
      isResults
      message
      data {
        ...InsuranceRateFields
      }
    }
  }
  ${fields}
`;
const create = gql`
  mutation InsuranceRateCreate($input: BHXHCauHinhTyLeInput!) {
    createBHXHCauHinhTyLe(input: $input) {
      isResults
      message
      data {
        ...InsuranceRateFields
      }
    }
  }
  ${fields}
`;
const update = gql`
  mutation InsuranceRateUpdate($maCauHinh: Int!, $input: BHXHCauHinhTyLeInput!) {
    updateBHXHCauHinhTyLe(maCauHinh: $maCauHinh, input: $input) {
      isResults
      message
      data {
        ...InsuranceRateFields
      }
    }
  }
  ${fields}
`;
const remove = gql`
  mutation InsuranceRateDelete($maCauHinh: Int!) {
    deleteBHXHCauHinhTyLe(maCauHinh: $maCauHinh) {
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
interface RatePage {
  pageIndex: number;
  pageSize: number;
  totalPages: number;
  totalRecords: number;
  items: InsuranceRate[];
}
const messages: Record<string, string> = {
  BHXH_CAU_HINH_NOT_FOUND: 'Cấu hình tỷ lệ đóng không còn tồn tại.',
  BHXH_INVALID_DATE_RANGE: invalidEndDateMessage,
  BHXH_INVALID_RATE: invalidRateMessage,
  REFERENCE_CONFLICT: 'Cấu hình đang được sử dụng nên không thể xóa.',
};
export class InsuranceRateError extends Error {}

function unwrap<T>(result: Result<T> | undefined, fallback: string): T {
  if (!result?.isResults || result.data == null)
    throw new InsuranceRateError(messages[result?.message ?? ''] ?? fallback);
  return result.data;
}

export async function listInsuranceRates(variables: {
  apDung: boolean | null;
  ngay: string | null;
  pageIndex: number;
  pageSize: number;
}) {
  const { data } = await apolloClient.query<{ danhSachBHXHCauHinhTyLe: Result<RatePage> }>({
    query: list,
    variables,
    fetchPolicy: 'no-cache',
  });
  return unwrap(data?.danhSachBHXHCauHinhTyLe, 'Không thể tải danh sách cấu hình.');
}

export async function getInsuranceRate(maCauHinh: number) {
  const { data } = await apolloClient.query<{ thongTinBHXHCauHinhTyLe: Result<InsuranceRate> }>({
    query: detail,
    variables: { maCauHinh },
    fetchPolicy: 'no-cache',
  });
  return unwrap(data?.thongTinBHXHCauHinhTyLe, 'Không thể tải chi tiết cấu hình.');
}

export async function saveInsuranceRate(input: InsuranceRateInput, maCauHinh?: number) {
  const { data } = await apolloClient.mutate<{
    createBHXHCauHinhTyLe?: Result<InsuranceRate>;
    updateBHXHCauHinhTyLe?: Result<InsuranceRate>;
  }>({
    mutation: maCauHinh === undefined ? create : update,
    variables: maCauHinh === undefined ? { input } : { input, maCauHinh },
  });
  return unwrap(
    maCauHinh === undefined ? data?.createBHXHCauHinhTyLe : data?.updateBHXHCauHinhTyLe,
    'Không thể lưu cấu hình tỷ lệ đóng.',
  );
}

export async function deleteInsuranceRate(maCauHinh: number) {
  const { data } = await apolloClient.mutate<{ deleteBHXHCauHinhTyLe: Result<boolean> }>({
    mutation: remove,
    variables: { maCauHinh },
  });
  const failure = 'Không thể xóa cấu hình tỷ lệ đóng.';
  if (!unwrap(data?.deleteBHXHCauHinhTyLe, failure)) throw new InsuranceRateError(failure);
}
