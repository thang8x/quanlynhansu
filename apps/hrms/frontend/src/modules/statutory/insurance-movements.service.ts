import { gql } from '@apollo/client/core';
import type { DocumentNode } from 'graphql';
import { apolloClient } from '@/services/graphql/apollo';
import type {
  Movement,
  MovementInput,
  MovementType,
  MovementTypeInput,
} from './insurance-movements';

const movementFields = gql`
  fragment InsuranceMovementFields on BHXHBienDongDto {
    maBienDong
    maNV
    hoTen
    ngaySinh
    email
    soDienThoai
    ngayTuyenDung
    maBoPhan
    tenBoPhan
    maChucVu
    tenChucVu
    thangNam
    loaiBienDong
    mucLuongDongCu
    mucLuongDongMoi
    ngayApDung
    ghiChu
    maDonViBHXH
    maLoaiBienDong
    maSoBHXH
    tuThang
    denThang
    ngayPhatSinh
    ngayKeKhai
    lyDoBienDong
    maQuyetDinh
    luongChucDanh
    phuCapTinhDong
    khoanBoSungTinhDong
    trangThai
    nguonPhatSinh
    maThamChieuNguon
  }
`;

const typeFields = gql`
  fragment InsuranceMovementTypeFields on BHXHLoaiBienDongDto {
    maLoaiBienDong
    tenLoaiBienDong
    nhomBienDong
    moTa
    huongBienDong
    thuTu
    trangThai
    yeuCauMucLuongCu
    yeuCauMucLuongMoi
    yeuCauNgayApDung
    yeuCauPheDuyet
    choPhepTuDong
  }
`;

const movements = gql`
  query InsuranceMovements($maLoaiBienDong: String, $pageIndex: Int!, $pageSize: Int!) {
    result: danhSachBHXHBienDong(
      maLoaiBienDong: $maLoaiBienDong
      pageIndex: $pageIndex
      pageSize: $pageSize
    ) {
      isResults
      message
      data {
        totalPages
        totalRecords
        items {
          ...InsuranceMovementFields
        }
      }
    }
  }
  ${movementFields}
`;

const movement = gql`
  query InsuranceMovement($id: Long!) {
    result: thongTinBHXHBienDong(maBienDong: $id) {
      isResults
      message
      data {
        ...InsuranceMovementFields
      }
    }
  }
  ${movementFields}
`;

const createMovement = gql`
  mutation CreateInsuranceMovement($input: BHXHBienDongInput!) {
    result: createBHXHBienDong(input: $input) {
      isResults
      message
      data {
        maBienDong
      }
    }
  }
`;

const updateMovement = gql`
  mutation UpdateInsuranceMovement($id: Long!, $input: BHXHBienDongInput!) {
    result: updateBHXHBienDong(maBienDong: $id, input: $input) {
      isResults
      message
      data {
        maBienDong
      }
    }
  }
`;

const removeMovement = gql`
  mutation DeleteInsuranceMovement($id: Long!) {
    result: deleteBHXHBienDong(maBienDong: $id) {
      isResults
      message
      data
    }
  }
`;

const types = gql`
  query InsuranceMovementTypes($pageIndex: Int!, $pageSize: Int!) {
    result: danhSachBHXHLoaiBienDong(pageIndex: $pageIndex, pageSize: $pageSize) {
      isResults
      message
      data {
        totalPages
        totalRecords
        items {
          ...InsuranceMovementTypeFields
        }
      }
    }
  }
  ${typeFields}
`;

const createType = gql`
  mutation CreateInsuranceMovementType($code: String!, $input: BHXHLoaiBienDongInput!) {
    result: createBHXHLoaiBienDong(maLoaiBienDong: $code, input: $input) {
      isResults
      message
      data {
        ...InsuranceMovementTypeFields
      }
    }
  }
  ${typeFields}
`;

const updateType = gql`
  mutation UpdateInsuranceMovementType($code: String!, $input: BHXHLoaiBienDongInput!) {
    result: updateBHXHLoaiBienDong(maLoaiBienDong: $code, input: $input) {
      isResults
      message
      data {
        ...InsuranceMovementTypeFields
      }
    }
  }
  ${typeFields}
`;

const removeType = gql`
  mutation DeleteInsuranceMovementType($code: String!) {
    result: deleteBHXHLoaiBienDong(maLoaiBienDong: $code) {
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

interface Page<T> {
  totalPages: number;
  totalRecords: number;
  items: T[];
}

const messages: Record<string, string> = {
  BHXH_BIEN_DONG_NOT_FOUND: 'Biến động BHXH không còn tồn tại.',
  BHXH_LOAI_BIEN_DONG_NOT_FOUND: 'Loại biến động BHXH không còn tồn tại.',
  BHXH_LOAI_BIEN_DONG_ALREADY_EXISTS: 'Mã loại biến động đã tồn tại.',
  INVALID_INPUT: 'Dữ liệu không hợp lệ. Hãy kiểm tra lại thông tin đã nhập.',
  REFERENCE_CONFLICT:
    'Dữ liệu đang được tham chiếu. Hãy kiểm tra nhân viên, đơn vị và loại biến động liên quan.',
};

class MovementError extends Error {}

export function movementError(cause: unknown, fallback: string) {
  return cause instanceof MovementError ? cause.message : fallback;
}

function unwrap<T>(result: Result<T> | undefined, fallback: string): T {
  if (!result?.isResults || result.data == null || result.data === false)
    throw new MovementError(messages[result?.message ?? ''] ?? fallback);
  return result.data;
}

async function query<T>(
  document: DocumentNode,
  variables: object,
  fallback: string,
  signal?: AbortSignal,
) {
  const { data } = await apolloClient.query<{ result: Result<T> }>({
    query: document,
    variables,
    fetchPolicy: 'no-cache',
    context: signal ? { fetchOptions: { signal }, queryDeduplication: false } : undefined,
  });
  return unwrap(data?.result, fallback);
}

async function mutate<T>(document: DocumentNode, variables: object, fallback: string) {
  const { data } = await apolloClient.mutate<{ result: Result<T> }>({
    mutation: document,
    variables,
  });
  return unwrap(data?.result, fallback);
}

async function allPages<T>(load: (index: number) => Promise<Page<T>>, signal: AbortSignal) {
  const items: T[] = [];
  for (let page = 1; !signal.aborted; page++) {
    const result = await load(page);
    items.push(...result.items);
    if (page >= result.totalPages) break;
  }
  signal.throwIfAborted();
  return items;
}

export function listMovements(
  type: string,
  pageIndex: number,
  pageSize: number,
  signal: AbortSignal,
) {
  return query<Page<Movement>>(
    movements,
    { maLoaiBienDong: type || null, pageIndex, pageSize },
    'Không thể tải biến động BHXH.',
    signal,
  );
}

export function listFilteredMovements(
  filters: { type: string; department: string; month: string },
  signal: AbortSignal,
) {
  return allPages(async (page) => {
    const result = await listMovements(filters.type, page, 200, signal);
    return {
      ...result,
      items: result.items.filter(
        (row) =>
          (!filters.department || row.maBoPhan?.trim() === filters.department.trim()) &&
          (!filters.month || row.tuThang.slice(0, 7) === filters.month),
      ),
    };
  }, signal);
}

export const getMovement = (id: number, signal: AbortSignal) =>
  query<Movement>(movement, { id }, 'Không thể tải chi tiết biến động.', signal);

export const saveMovement = (input: MovementInput, id?: number) =>
  mutate<{ maBienDong: number }>(
    id === undefined ? createMovement : updateMovement,
    id === undefined ? { input } : { id, input },
    'Không thể lưu biến động BHXH.',
  );

export const deleteMovement = (id: number) =>
  mutate<boolean>(removeMovement, { id }, 'Không thể xóa biến động BHXH.');

export const listMovementTypes = (signal: AbortSignal) =>
  allPages(
    (pageIndex) =>
      query<Page<MovementType>>(
        types,
        { pageIndex, pageSize: 200 },
        'Không thể tải danh mục loại biến động.',
        signal,
      ),
    signal,
  );

export const saveMovementType = (code: string, input: MovementTypeInput, create: boolean) =>
  mutate<MovementType>(
    create ? createType : updateType,
    { code, input },
    'Không thể lưu loại biến động.',
  );

export const deleteMovementType = (code: string) =>
  mutate<boolean>(removeType, { code }, 'Không thể xóa loại biến động.');
