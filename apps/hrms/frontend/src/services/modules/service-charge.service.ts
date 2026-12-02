import { gql } from '@apollo/client/core';
import { apolloClient } from '@/services/graphql/apollo';
import { exactPeriodId } from '@/modules/attendance-periods/period.service';

export interface ServiceChargeConfig {
  id: string | number;
  kyLuong: string | number;
  nam: number;
  thang: number;
  quyScThangTruoc: number | null;
  quyScThang: number | null;
  trangThai: 'TEMPORATE' | 'FIXING' | 'COMPLETE';
  createdBy: string | null;
  createdAt: string | null;
  updatedBy: string | null;
  updatedAt: string | null;
}
export interface ServiceChargeInput {
  kyLuong: string | number;
  quyScThangTruoc: number | null;
  quyScThang: number | null;
}
interface Result {
  isResults: boolean;
  message?: string;
  data: ServiceChargeConfig | null;
}
const fields = `id kyLuong nam thang quyScThangTruoc quyScThang trangThai
  createdBy createdAt updatedBy updatedAt`;

export interface ServiceChargeStaff {
  id: string | number;
  serviceChargeId: string | number;
  maNhanVien: string;
  ho: string;
  tenDem: string;
  ten: string;
  ngaySinh: string;
  gender: string | null;
  maBoPhan: string;
  tenBoPhan: string;
  maChucVu: string;
  tenChucVu: string;
  heSoSC: number;
  soTienSC: number;
}
export interface ServiceChargeStaffPage {
  items: ServiceChargeStaff[];
  totalCount: number;
  tongTienSC: number;
  page: number;
  pageSize: number;
}
interface ApiResult<T> {
  isResults: boolean;
  message: string;
  data: T | null;
}
export interface ServiceChargeRunOutput {
  result: number;
  msg: string;
}

/** Tháng hiện tại theo múi giờ nghiệp vụ, kể cả trình duyệt chạy ở quốc gia khác. */
export function serviceChargeCurrentMonth(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(now);
  return `${parts.find((p) => p.type === 'year')!.value}-${parts.find((p) => p.type === 'month')!.value}`;
}

export async function getServiceChargePeriod(period: string, signal?: AbortSignal) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(period))
    throw new Error('Tháng Service Charge không hợp lệ.');
  const [nam, thang] = period.split('-').map(Number);
  const { data } = await apolloClient.query<{
    thongTinKyServiceCharge: ApiResult<ServiceChargeConfig>;
  }>({
    query: gql(`query ServiceChargePeriod { thongTinKyServiceCharge(nam: ${nam}, thang: ${thang}) {
      isResults message data { ${fields} }
    } }`),
    fetchPolicy: 'no-cache',
    errorPolicy: 'none',
    context: { fetchOptions: { signal } },
  });
  const result = data?.thongTinKyServiceCharge;
  if (!result?.isResults) throw new Error(result?.message || 'Không thể tải kỳ Service Charge.');
  return result.data;
}

export async function getServiceChargeStaff(
  id: string | number,
  page = 1,
  pageSize = 20,
  signal?: AbortSignal,
) {
  if (
    !Number.isInteger(page) ||
    page < 1 ||
    !Number.isInteger(pageSize) ||
    pageSize < 1 ||
    pageSize > 100
  )
    throw new Error('Thông tin phân trang không hợp lệ.');
  const { data } = await apolloClient.query<{
    danhSachServiceChargeNhanVien: ApiResult<ServiceChargeStaffPage>;
  }>({
    query:
      gql(`query ServiceChargeStaff { danhSachServiceChargeNhanVien(serviceChargeId: ${exactPeriodId(id)}, page: ${page}, pageSize: ${pageSize}) {
      isResults message data { totalCount tongTienSC page pageSize items {
        id serviceChargeId maNhanVien ho tenDem ten ngaySinh gender maBoPhan tenBoPhan maChucVu tenChucVu heSoSC soTienSC
      } }
    } }`),
    fetchPolicy: 'no-cache',
    errorPolicy: 'none',
    context: { fetchOptions: { signal } },
  });
  const result = data?.danhSachServiceChargeNhanVien;
  if (!result?.isResults || !result.data)
    throw new Error(result?.message || 'Không thể tải danh sách phân bổ.');
  return result.data;
}

export async function allocateServiceCharge(master: ServiceChargeConfig) {
  // Procedure hiện đặt tên @KyChamCongId nhưng hợp đồng nghiệp vụ yêu cầu truyền master.KyLuong.
  // Người thực hiện được backend lấy từ phiên đăng nhập, không nhận từ trình duyệt.
  const { data } = await apolloClient.mutate<{
    phanBoServiceCharge: ApiResult<ServiceChargeRunOutput>;
  }>({
    mutation: gql(`mutation AllocateServiceCharge { phanBoServiceCharge(
      serviceChargeId: ${exactPeriodId(master.id)}, kyChamCongId: ${exactPeriodId(master.kyLuong)},
      trangThaiSCDuocTinh: ${JSON.stringify(master.trangThai)}
    ) { isResults message data { result msg } } }`),
    errorPolicy: 'none',
  });
  const result = data?.phanBoServiceCharge;
  if (!result?.data) throw new Error(result?.message || 'Không thể chạy phân bổ phí phục vụ.');
  return result;
}

export function isValidServiceChargeMoney(value: number | null) {
  return (
    value === null ||
    (Number.isFinite(value) &&
      Math.abs(value) <= 9999999999.99 &&
      Math.round(value * 100) / 100 === value)
  );
}

export async function getServiceChargeConfig(kyLuong: string | number, signal?: AbortSignal) {
  // Dùng literal đã xác thực để giữ chính xác bigint qua bộ chuyển đổi JSON hiện tại.
  const { data } = await apolloClient.query<{ thongTinServiceCharge: Result }>({
    query:
      gql(`query ServiceChargeConfig { thongTinServiceCharge(kyLuong: ${exactPeriodId(kyLuong)}) {
      isResults message data { ${fields} }
    } }`),
    fetchPolicy: 'no-cache',
    errorPolicy: 'none',
    context: { fetchOptions: { signal } },
  });
  const result = data?.thongTinServiceCharge;
  if (!result?.isResults)
    throw new Error(result?.message || 'Không thể tải thiết lập phí phục vụ.');
  return result.data;
}

export async function saveServiceChargeConfig(
  id: string | number | null,
  input: ServiceChargeInput,
) {
  if (
    !isValidServiceChargeMoney(input.quyScThangTruoc) ||
    !isValidServiceChargeMoney(input.quyScThang)
  )
    throw new Error('Số tiền tối đa 9.999.999.999,99 và có tối đa 2 chữ số thập phân.');
  const field = id == null ? 'createServiceCharge' : 'updateServiceCharge';
  const idArgument = id == null ? '' : `id: ${exactPeriodId(id)},`;
  const { data } = await apolloClient.mutate<Record<string, Result>>({
    mutation: gql(`mutation SaveServiceChargeConfig { ${field}(${idArgument} input: {
      kyLuong: ${exactPeriodId(input.kyLuong)},
      quyScThangTruoc: ${input.quyScThangTruoc}, quyScThang: ${input.quyScThang}
    }) { isResults message data { ${fields} } } }`),
    errorPolicy: 'none',
  });
  const result = data?.[field];
  if (!result?.isResults || !result.data)
    throw new Error(result?.message || 'Không thể lưu thiết lập phí phục vụ.');
  return result.data;
}
