import { gql } from '@apollo/client/core';
import { apolloClient } from '@/services/graphql/apollo';

export interface ManualAssignmentInput {
  id: string | null;
  maBoPhan: string;
  maCa: string;
  maChucVu: string | null;
  maNhanVien: string;
  ngayLamViec: string;
  thoiGianBatDau: string;
  thoiGianKetThuc: string;
}
export interface ManualAssignmentResult {
  tongSo: number;
  soThemMoi: number;
  soCapNhat: number;
}

export async function saveManualAssignments(rows: ManualAssignmentInput[]) {
  if (!rows.length || rows.length > 10000) throw new Error('scheduleManual.errors.batch');
  const keys = new Set<string>();
  const ids = new Set<string>();
  // Integer literals preserve SQL bigint IDs without converting them to JS numbers.
  const inputs = rows.map((row) => {
    if (
      row.id !== null &&
      (!/^[1-9]\d*$/.test(row.id) || BigInt(row.id) > 9223372036854775807n || ids.has(row.id))
    )
      throw new Error('scheduleManual.errors.id');
    if (row.id !== null) ids.add(row.id);
    const key = `${row.maNhanVien}/${row.ngayLamViec}`;
    if (keys.has(key)) throw new Error('scheduleManual.errors.duplicate');
    keys.add(key);
    return (
      '{' +
      Object.entries(row)
        .map(
          ([key, value]) => `${key}: ${key === 'id' ? (value ?? 'null') : JSON.stringify(value)}`,
        )
        .join(',') +
      '}'
    );
  });
  const mutation = gql`mutation PhanCongCaManual {
    phanCongCaManual(danhSach: [${inputs.join(',')}]) {
      isResults message data { soCapNhat soThemMoi tongSo }
    }
  }`;
  const { data } = await apolloClient.mutate<{
    phanCongCaManual: { isResults: boolean; message?: string; data: ManualAssignmentResult | null };
  }>({ mutation, errorPolicy: 'none' });
  const result = data?.phanCongCaManual;
  if (!result?.isResults || !result.data)
    throw new Error(result?.message || 'scheduleManual.errors.save');
  return result.data;
}
