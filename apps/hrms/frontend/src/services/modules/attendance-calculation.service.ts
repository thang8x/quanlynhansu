import { gql } from '@apollo/client/core';
import { apolloClient } from '@/services/graphql/apollo';
import { exactPeriodId } from '@/modules/attendance-periods/period.service';

export interface AttendanceCalculationOutput {
  result: number;
  msg: string;
}

interface AttendanceCalculationResponse {
  isResults: boolean;
  message: string;
  data: AttendanceCalculationOutput | null;
}

type CalculationTarget =
  | { kind: 'batch' }
  | { kind: 'month'; employeeCode?: string | null; year?: number; month?: number }
  | { kind: 'day'; date: string };

export async function runAttendanceCalculation(
  kyChamCongId: string | number,
  target: CalculationTarget,
): Promise<AttendanceCalculationResponse> {
  const field = {
    batch: 'tinhChamCongHangLoat',
    month: 'chamCongThang',
    day: 'tinhChamCongNgayTheoNhanVien',
  }[target.kind];

  // Use an exact numeric literal for bigint IDs. The day mutation applies to the entire date.
  const day = target.kind === 'day' ? ', ngayChamCong: ' + JSON.stringify(target.date) : '';
  const monthScope =
    target.kind === 'month'
      ? `, nam: ${JSON.stringify(target.year ?? null)}, thang: ${JSON.stringify(target.month ?? null)}, giaTriDaDuyet: null, maNhanVien: ${JSON.stringify(target.employeeCode ?? null)}`
      : '';
  const { data } = await apolloClient.mutate<Record<string, AttendanceCalculationResponse>>({
    mutation: gql(`mutation RunAttendanceCalculation {
      ${field}(input: { kyChamCongId: ${exactPeriodId(kyChamCongId)}${day}${monthScope} }) {
        isResults message data { result msg }
      }
    }`),
    errorPolicy: 'none',
  });
  const response = data?.[field];
  if (!response) throw new Error('Không nhận được kết quả chấm công.');
  return {
    ...response,
    message: response.data?.msg || response.message || 'Máy chủ đã trả kết quả chấm công.',
  };
}
