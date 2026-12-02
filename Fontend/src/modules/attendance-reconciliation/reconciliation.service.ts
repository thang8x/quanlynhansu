import { gql } from '@apollo/client/core';
import { apolloClient } from '@/services/graphql/apollo';
import { exactPeriodId } from '@/modules/attendance-periods/period.service';

export interface Page<T> {
  items: T[];
  pageIndex: number;
  totalPages: number;
  totalRecords: number;
}

type WireId = string | number;
export interface ScheduleOverlap {
  maQuyTac: string;
  maNhanVien: string;
  maBoPhan: string | null;
  ngayCong: string;
  phanCongCaId: WireId;
  phanCongCaLienQuanId: WireId;
  thoiGianChongCheoTu: string;
  thoiGianChongCheoDen: string;
}

export interface ReconciliationRun {
  id: WireId;
  kyChamCongId: WireId;
  maBoPhan: string | null;
  phamVi: string;
  lanChay: number;
  trangThai: string;
  tongNhanVien: number;
  tongBatThuong: number;
  batDauLuc: string;
  ketThucLuc: string | null;
  daChot: boolean;
  chotLuc: string | null;
  nguoiChot: string | null;
  ghiChuChot: string | null;
}

export interface Rule {
  maQuyTac: string;
  tenQuyTac: string;
  moTa: string | null;
}

export interface RunDetail {
  lanChay: ReconciliationRun;
  tongHop: { maQuyTacId: string; trangThai: string; soLuong: number }[];
}

export interface Issue {
  id: WireId;
  maNhanVien: string;
  maBoPhan: string | null;
  ngayCong: string;
  phanCongCaId: WireId | null;
  maQuyTacId: string;
  mucDo: string;
  trangThai: string;
  moTa: string | null;
  giaTriDuKien: string | null;
  giaTriThucTe: string | null;
}

export interface IssueFilter {
  maNhanVien?: string;
  maBoPhan?: string;
  tuNgay?: string;
  denNgay?: string;
  maQuyTac?: string;
  trangThai?: string;
  mucDo?: string;
  onlyBlocking: boolean;
}

export interface ReconciliationException {
  maNgoaiLe: WireId;
  maChiTiet: WireId;
  maLoaiNgoaiLe: string;
  noiDung: string | null;
  trangThaiXuLy: string;
  huongXuLy: string | null;
  lyDoXuLy: string | null;
  nguoiXuLy: string | null;
  ngayXuLy: string | null;
  chanChotCong: boolean;
}

export interface HistoryEntry {
  maLichSu: WireId;
  maChiTiet: WireId | null;
  hanhDong: string;
  lyDo: string | null;
  ghiChu: string | null;
  nguoiThucHien: string;
  thoiGian: string;
  correlationId: string | null;
}

const RUN_FIELDS = `
  id kyChamCongId maBoPhan phamVi lanChay trangThai tongNhanVien tongBatThuong
  batDauLuc ketThucLuc daChot chotLuc nguoiChot ghiChuChot
`;
const PAGE_FIELDS = 'pageIndex totalPages totalRecords';
export const RECONCILIATION_PAGE_SIZE = 20;
const page = (pageIndex: number) => ({ pageIndex, pageSize: RECONCILIATION_PAGE_SIZE });

function normalizeRun(run: ReconciliationRun) {
  return { ...run, id: exactPeriodId(run.id), kyChamCongId: exactPeriodId(run.kyChamCongId) };
}

async function read<T>(
  field: string,
  query: ReturnType<typeof gql>,
  signal: AbortSignal,
  variables?: Record<string, unknown>,
): Promise<T> {
  const { data } = await apolloClient.query<
    Record<
      string,
      {
        isResults: boolean;
        message?: string;
        data: T | null;
      }
    >
  >({
    query,
    variables,
    fetchPolicy: 'no-cache',
    errorPolicy: 'none',
    context: { fetchOptions: { signal }, queryDeduplication: false },
  });
  const result = data?.[field];
  if (!result?.isResults || result.data == null)
    throw new Error(result?.message || 'Không thể tải dữ liệu đối soát công.');
  return result.data;
}

export function listScheduleOverlaps(periodId: string, signal: AbortSignal) {
  return read<ScheduleOverlap[]>(
    'phanCongChongCheo',
    gql`
      query ReconciliationScheduleOverlaps {
        phanCongChongCheo(kyChamCongId: ${exactPeriodId(periodId)}) {
          isResults
          message
          data {
            maQuyTac maNhanVien maBoPhan ngayCong phanCongCaId phanCongCaLienQuanId
            thoiGianChongCheoTu thoiGianChongCheoDen
          }
        }
      }
    `,
    signal,
  ).then((rows) =>
    rows.map((row) => ({
      ...row,
      phanCongCaId: exactPeriodId(row.phanCongCaId),
      phanCongCaLienQuanId: exactPeriodId(row.phanCongCaLienQuanId),
    })),
  );
}

export function listRuns(periodId: string, pageIndex: number, signal: AbortSignal) {
  return read<Page<ReconciliationRun>>(
    'danhSachLanChayDoiSoat',
    gql`
    query ReconciliationRuns($pageIndex: Int!, $pageSize: Int!) {
      danhSachLanChayDoiSoat(input: {
        kyChamCongId: ${exactPeriodId(periodId)}, pageIndex: $pageIndex, pageSize: $pageSize
      }) {
        isResults message
        data { ${PAGE_FIELDS} items { ${RUN_FIELDS} } }
      }
    }
  `,
    signal,
    page(pageIndex),
  ).then((result) => ({
    ...result,
    items: result.items.map(normalizeRun),
  }));
}

export function getRun(id: string, signal: AbortSignal) {
  return read<RunDetail>(
    'chiTietLanChayDoiSoat',
    gql`
    query ReconciliationRun {
      chiTietLanChayDoiSoat(doiSoatCongId: ${exactPeriodId(id)}) {
        isResults message
        data { lanChay { ${RUN_FIELDS} } tongHop { maQuyTacId trangThai soLuong } }
      }
    }
  `,
    signal,
  ).then((result) => ({ ...result, lanChay: normalizeRun(result.lanChay) }));
}

export function listRules(signal: AbortSignal) {
  return read<Rule[]>(
    'danhSachQuyTacDoiSoat',
    gql`
      query ReconciliationRules {
        danhSachQuyTacDoiSoat {
          isResults
          message
          data {
            maQuyTac
            tenQuyTac
            moTa
          }
        }
      }
    `,
    signal,
  );
}

export function listIssues(
  id: string,
  filter: IssueFilter,
  pageIndex: number,
  signal: AbortSignal,
) {
  return read<Page<Issue>>(
    'danhSachBatThuongChamCong',
    gql`
    query ReconciliationIssues($input: DoiSoatIssueFilterInput!) {
      danhSachBatThuongChamCong(doiSoatCongId: ${exactPeriodId(id)}, input: $input) {
        isResults message
        data {
          ${PAGE_FIELDS}
          items {
            id maNhanVien maBoPhan ngayCong phanCongCaId maQuyTacId mucDo
            trangThai moTa giaTriDuKien giaTriThucTe
          }
        }
      }
    }
  `,
    signal,
    { input: { ...filter, ...page(pageIndex) } },
  ).then((result) => ({
    ...result,
    items: result.items.map((item) => ({
      ...item,
      id: exactPeriodId(item.id),
      phanCongCaId: item.phanCongCaId === null ? null : exactPeriodId(item.phanCongCaId),
    })),
  }));
}

export function listExceptions(id: string, pageIndex: number, signal: AbortSignal) {
  return read<Page<ReconciliationException>>(
    'danhSachNgoaiLeDoiSoatCong',
    gql`
    query ReconciliationExceptions($pageIndex: Int!, $pageSize: Int!) {
      danhSachNgoaiLeDoiSoatCong(doiSoatCongId: ${exactPeriodId(id)}, input: {
        pageIndex: $pageIndex, pageSize: $pageSize
      }) {
        isResults message
        data {
          ${PAGE_FIELDS}
          items {
            maNgoaiLe maChiTiet maLoaiNgoaiLe noiDung trangThaiXuLy
            huongXuLy lyDoXuLy nguoiXuLy ngayXuLy chanChotCong
          }
        }
      }
    }
  `,
    signal,
    page(pageIndex),
  ).then((result) => ({
    ...result,
    items: result.items.map((item) => ({
      ...item,
      maNgoaiLe: exactPeriodId(item.maNgoaiLe),
      maChiTiet: exactPeriodId(item.maChiTiet),
    })),
  }));
}

export function listHistory(id: string, pageIndex: number, signal: AbortSignal) {
  return read<Page<HistoryEntry>>(
    'lichSuDoiSoatCong',
    gql`
    query ReconciliationHistory($pageIndex: Int!, $pageSize: Int!) {
      lichSuDoiSoatCong(doiSoatCongId: ${exactPeriodId(id)}, input: {
        pageIndex: $pageIndex, pageSize: $pageSize
      }) {
        isResults message
        data {
          ${PAGE_FIELDS}
          items { maLichSu maChiTiet hanhDong lyDo ghiChu nguoiThucHien thoiGian correlationId }
        }
      }
    }
  `,
    signal,
    page(pageIndex),
  ).then((result) => ({
    ...result,
    items: result.items.map((item) => ({
      ...item,
      maLichSu: exactPeriodId(item.maLichSu),
      maChiTiet: item.maChiTiet === null ? null : exactPeriodId(item.maChiTiet),
    })),
  }));
}
