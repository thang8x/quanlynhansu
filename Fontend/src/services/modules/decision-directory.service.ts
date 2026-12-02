import { gql } from '@apollo/client/core';
import { MASTER_CODES } from '@/graphql/employee/employee.documents';
import type { DocumentNode } from 'graphql';
import { apolloClient } from '@/services/graphql/apollo';
import type { DecisionEmployee } from '@/types/employee-decision';
export interface DecisionDirectoryOption {
  code: string;
  name: string;
}
export const DECISION_DEPARTMENTS = gql`
  query DecisionDepartments {
    danhSachBoPhan {
      isResults
      message
      data {
        maBoPhan
        tenBoPhan
      }
    }
  }
`;
export const DECISION_POSITIONS = gql`
  query DecisionPositions($maBoPhan: String) {
    danhSachChucVu(maBoPhan: $maBoPhan) {
      isResults
      message
      data {
        maChucVu
        tenChucVu
        maBoPhan
      }
    }
  }
`;
export const DECISION_EMPLOYEES = gql`
  query DecisionEmployees($maBoPhan: String) {
    danhSachNhanVien(maBoPhan: $maBoPhan) {
      isResults
      message
      data {
        maNhanVien
        hoTen
        maBoPhan
        tenBoPhan
        maChucVu
        tenChucVu
        trangThaiNhanVien
      }
    }
  }
`;
async function read<T>(document: DocumentNode, field: string, variables = {}): Promise<T[]> {
  const result = await apolloClient.query<
    Record<string, { isResults: boolean; message?: string; data: T[] | null }>
  >({
    query: document,
    variables,
    fetchPolicy: 'no-cache',
    errorPolicy: 'none',
  });
  const response = result.data?.[field];
  if (!response?.isResults || !Array.isArray(response.data))
    throw new Error(response?.message || 'Không tải được danh mục nhân sự.');
  return response.data;
}
export const decisionDirectoryService = {
  async decisionTypes(): Promise<DecisionDirectoryOption[]> {
    const rows = await read<{ maKey: string; tenGiaTri: string } | null>(
      MASTER_CODES,
      'danhSachMasterCode',
      { phanLoai: '09' },
    );
    const options = rows
      .filter((row) => row !== null)
      .map((row) => ({ code: row.maKey.trim(), name: row.tenGiaTri.trim() }))
      .filter((row) => row.code.startsWith('09') && row.name);
    return [...new Map(options.map((row) => [row.code, row])).values()].sort((a, b) =>
      a.code.localeCompare(b.code),
    );
  },
  async departments(): Promise<DecisionDirectoryOption[]> {
    const rows = await read<{ maBoPhan: string; tenBoPhan: string }>(
      DECISION_DEPARTMENTS,
      'danhSachBoPhan',
    );
    return rows.map((row) => ({ code: row.maBoPhan.trim(), name: row.tenBoPhan.trim() }));
  },
  async positions(department: string | null): Promise<DecisionDirectoryOption[]> {
    const rows = await read<{ maChucVu: string; tenChucVu: string }>(
      DECISION_POSITIONS,
      'danhSachChucVu',
      { maBoPhan: department?.trim() || null },
    );
    return rows.map((row) => ({ code: row.maChucVu.trim(), name: row.tenChucVu.trim() }));
  },
  async employees(department: string | null): Promise<DecisionEmployee[]> {
    const rows = await read<{
      maNhanVien: string;
      hoTen: string;
      maBoPhan?: string;
      maChucVu?: string;
      tenBoPhan?: string;
      tenChucVu?: string;
      trangThaiNhanVien?: string;
    }>(DECISION_EMPLOYEES, 'danhSachNhanVien', { maBoPhan: department?.trim() || null });
    return rows.map((row) => ({
      id: row.maNhanVien.trim(),
      name: row.hoTen.trim(),
      contract: '',
      salaryLoaded: false,
      state: row.trangThaiNhanVien?.trim() || '',
      snapshot: {
        department: row.tenBoPhan?.trim() || '',
        departmentCode: row.maBoPhan?.trim() || '',
        positionCode: row.maChucVu?.trim() || '',
        position: row.tenChucVu?.trim() || '',
        components: { BASE: 0, POSITION: 0 },
      },
    }));
  },
};
