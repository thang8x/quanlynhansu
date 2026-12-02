import type {
  ContractDashboardStatistics,
  ContractDistribution,
  ContractDto,
} from '@/types/contract-api';
import { normalizeContractStatus, validContractDate } from '@/utils/contract';

const DAY = 86_400_000;
export function contractDashboardToday(now = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  return ['year', 'month', 'day']
    .map((key) => parts.find((part) => part.type === key)!.value)
    .join('-');
}
function dateKey(value?: string | null) {
  const key = value?.slice(0, 10) || '';
  return validContractDate(key) ? key : '';
}
export function contractExpiryFilter(today = contractDashboardToday()) {
  return {
    trangThaiHopDong: 'ACTIVE',
    ngayBatDauDen: today,
    ngayKetThucTu: today,
    ngayKetThucDen: new Date(Date.parse(today) + 30 * DAY).toISOString().slice(0, 10),
  };
}
export function buildContractDashboard(
  contracts: readonly ContractDto[],
  today = contractDashboardToday(),
) {
  const types = new Map<string, ContractDistribution>();
  const departments = new Map<string, ContractDistribution>();
  const employees = new Set<string>();
  const activeByEmployee = new Map<string, number>();
  const expiring: ContractDto[] = [],
    pending: ContractDto[] = [];
  let activeCount = 0;
  function group(
    target: Map<string, ContractDistribution>,
    code: string | null | undefined,
    name: string | null | undefined,
    fallback: string,
    active: boolean,
    waiting: boolean,
  ) {
    const ma = code?.trim() || '__NONE';
    let item = target.get(ma);
    if (!item) {
      item = {
        ma,
        ten: name?.trim() || (ma === '__NONE' ? fallback : ma),
        soLuong: 0,
        dangHieuLuc: 0,
        choKy: 0,
      };
      target.set(ma, item);
    } else if (name?.trim() && (item.ten === ma || item.ma === '__NONE')) item.ten = name.trim();
    item.soLuong++;
    if (active) item.dangHieuLuc++;
    if (waiting) item.choKy++;
  }
  for (const row of contracts) {
    const employee = row.maNhanVien?.trim();
    if (employee) employees.add(employee);
    const start = dateKey(row.ngayBatDau),
      end = dateKey(row.ngayKetThuc);
    const status = normalizeContractStatus(row.trangThaiHopDong);
    const active =
      status === 'ACTIVE' &&
      !!start &&
      start <= today &&
      (!row.ngayKetThuc || (!!end && end >= today));
    const waiting = status === 'PENDING';
    if (active) {
      activeCount++;
      if (employee) activeByEmployee.set(employee, (activeByEmployee.get(employee) || 0) + 1);
      if (end) {
        const days = Math.round((Date.parse(end) - Date.parse(today)) / DAY);
        if (days <= 30) expiring.push({ ...row, soNgayConLai: days });
      }
    }
    if (waiting) pending.push(row);
    group(types, row.maLoaiHopDong, row.tenLoaiHopDong, 'Chưa xác định loại', active, waiting);
    group(departments, row.maBoPhan, row.tenBoPhan, 'Chưa phân bộ phận', active, waiting);
  }
  const tie = (a: ContractDto, b: ContractDto) => String(a.id).localeCompare(String(b.id));
  expiring.sort((a, b) => a.soNgayConLai! - b.soNgayConLai! || tie(a, b));
  pending.sort(
    (a, b) =>
      (dateKey(a.ngayKyHopDong) || '9999').localeCompare(dateKey(b.ngayKyHopDong) || '9999') ||
      tie(a, b),
  );
  const distribution = (groups: Map<string, ContractDistribution>) =>
    [...groups.values()].sort((a, b) => b.soLuong - a.soLuong || a.ma.localeCompare(b.ma));
  const statistics: ContractDashboardStatistics = {
    tongNhanVien: employees.size,
    tongHopDong: contracts.length,
    dangHieuLuc: activeCount,
    sapHetHan: expiring.length,
    choKy: pending.length,
    nhanVienNhieuHopDongHieuLuc: [...activeByEmployee.values()].filter((count) => count > 1).length,
    theoLoaiHopDong: distribution(types),
    theoBoPhan: distribution(departments),
    ngayThongKe: today,
  };
  return { statistics, expiring, pending };
}
