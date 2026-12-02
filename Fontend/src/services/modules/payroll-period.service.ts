import { gql } from '@apollo/client/core';
import { apolloClient } from '@/services/graphql/apollo';
import { createPeriod, exactPeriodId, listPeriods } from '@/modules/attendance-periods/period.service';

export type PayrollStatus = 'TAO_MOI' | 'RUNNING' | 'LOCK' | 'ACCEPT' | 'COMPLETE';
export interface PayrollPeriod {
  id: string | number;
  nam: number;
  thang: number;
  kyChamCongId: string | number;
  tienTe: string;
  tinhTrang: PayrollStatus;
  lanTinhLuongThu: number;
  ngayTinhLuongGanNhat: string;
  ngayChotLuong: string | null;
  nguoiChotLuong: string | null;
  ngayDuyetLuong: string | null;
  ngayChuyenLuong: string | null;
  createdAt: string;
  createdBy: string;
}
export interface PayrollPeriodInput {
  nam: number;
  thang: number;
  kyChamCongId: string | number;
  tienTe: string;
}
interface Result { isResults: boolean; message?: string; data: PayrollPeriod | null }
export const payrollStatusLabels: Record<PayrollStatus, string> = {
  TAO_MOI: 'Tạo mới', RUNNING: 'Đang tính lương', LOCK: 'Đã chốt lương',
  ACCEPT: 'Đã duyệt lương', COMPLETE: 'Đã chuyển lương',
};
const fields = `id nam thang kyChamCongId tienTe tinhTrang lanTinhLuongThu ngayTinhLuongGanNhat
  ngayChotLuong nguoiChotLuong ngayDuyetLuong ngayChuyenLuong createdAt createdBy`;

export async function getPayrollAttendancePeriod(period: string, createIfMissing = false) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(period)) throw new Error('Tháng kỳ công không hợp lệ.');
  const [nam, thang] = period.split('-').map(Number);
  const filter = { nam, thang, trangThai: null };
  const periods = await listPeriods(filter);
  if (periods.length > 1) throw new Error('Có nhiều kỳ chấm công trong tháng. Vui lòng kiểm tra lại dữ liệu.');
  if (periods[0] || !createIfMissing) return periods[0] ?? null;

  // Chỉ tạo khi lưu thiết lập. Ngày đầu/cuối tháng được giữ dạng ngày địa phương qua API kỳ công.
  const lastDay = new Date(Date.UTC(nam, thang, 0)).getUTCDate();
  try {
    return await createPeriod({
      nam, thang, tuNgay: period + '-01', denNgay: period + '-' + String(lastDay).padStart(2, '0'),
      ghiChu: null,
    });
  } catch (error) {
    // Hai người cùng lưu có thể cùng phát hiện kỳ chưa tồn tại. Dùng lại kỳ vừa được tạo.
    if (!(error instanceof Error) || error.message !== 'KY_CHAM_CONG_DUPLICATE') throw error;
    const created = await listPeriods(filter);
    if (created.length !== 1) throw error;
    return created[0];
  }
}

export async function getPayrollPeriod(period: string, signal?: AbortSignal) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(period)) throw new Error('Tháng lương không hợp lệ.');
  const [nam, thang] = period.split('-').map(Number);
  const { data } = await apolloClient.query<{ thongTinKyLuong: Result }>({
    query: gql(`query PayrollPeriod { thongTinKyLuong(nam: ${nam}, thang: ${thang}) {
      isResults message data { ${fields} }
    } }`),
    fetchPolicy: 'no-cache', errorPolicy: 'none', context: { fetchOptions: { signal } },
  });
  if (!data?.thongTinKyLuong?.isResults)
    throw new Error(data?.thongTinKyLuong?.message || 'Không thể tải kỳ lương.');
  // data null là chế độ tạo mới, chỉ hợp lệ khi query đã thành công.
  return data.thongTinKyLuong.data;
}

async function mutate(field: string, args: string) {
  const { data } = await apolloClient.mutate<Record<string, Result>>({
    mutation: gql(`mutation SavePayrollPeriod { ${field}(${args}) {
      isResults message data { ${fields} }
    } }`), errorPolicy: 'none',
  });
  const result = data?.[field];
  if (!result?.isResults || !result.data) throw new Error(result?.message || 'Không thể lưu kỳ lương.');
  return result.data;
}

export function savePayrollPeriod(id: string | number | null, input: PayrollPeriodInput) {
  if (!Number.isInteger(input.nam) || input.nam < 1 || input.nam > 9999 ||
      !Number.isInteger(input.thang) || input.thang < 1 || input.thang > 12 ||
      !/^[A-Z]{3}$/.test(input.tienTe)) throw new Error('Thông tin kỳ lương không hợp lệ.');
  // Literal số nguyên giữ chính xác ID bigint khi vượt giới hạn Number của JavaScript.
  const args = `input: { nam: ${input.nam}, thang: ${input.thang},
    kyChamCongId: ${exactPeriodId(input.kyChamCongId)}, tienTe: ${JSON.stringify(input.tienTe)} }`;
  return mutate(id == null ? 'createKyLuong' : 'updateKyLuong',
    id == null ? args : `id: ${exactPeriodId(id)}, ${args}`);
}

export function changePayrollStatus(id: string | number, status: PayrollStatus) {
  return mutate('updateTrangThaiKyLuong', `id: ${exactPeriodId(id)}, tinhTrang: ${JSON.stringify(status)}`);
}
