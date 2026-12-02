import type { EmployeeContract } from '@/types/contract-api';
import { formatLocalDate } from '@/utils/date.utils';

const dayInMs = 86_400_000;
const missingDay = Number.MIN_SAFE_INTEGER;
const statusLabels: Record<string, string> = {
  DRAFT: 'Nháp',
  PENDING: 'Chờ ký',
  SIGNED: 'Ký',
  ACTIVE: 'Hiệu lực',
  EXP: 'Hết hạn',
  UNACTIVE: 'Hết hiệu lực',
  '1': 'Nháp',
  '2': 'Chờ ký',
  '3': 'Ký',
  '4': 'Hiệu lực',
  '5': 'Hết hạn',
  '6': 'Hết hiệu lực',
};

export function employeeContractStatus(contract: EmployeeContract) {
  return statusLabels[contract.trangThaiHopDong.trim()] ?? (contract.tenTrangThaiHopDong || '—');
}

function calendarDay(value: string | null) {
  // Treat the API's date portion and the local system date as calendar days.
  const date = value?.slice(0, 10);
  const timestamp = Date.parse(`${date}T00:00:00Z`);
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === date
    ? timestamp / dayInMs
    : null;
}

export function selectEmployeeContract(contracts: EmployeeContract[], now = new Date()) {
  const today = calendarDay(formatLocalDate(now))!;
  const periods = contracts.map((contract) => {
    const start = calendarDay(contract.ngayBatDau);
    const end = calendarDay(contract.ngayKetThuc);
    const status = contract.trangThaiHopDong.trim();
    const signed = ['SIGNED', 'ACTIVE', '3', '4'].includes(status);
    const historical = ['EXP', 'UNACTIVE', '5', '6', '7'].includes(status);
    const daysLeft = end == null ? null : end - today;
    const expired = (signed || historical) && daysLeft != null && daysLeft < 0;
    const upcoming = start != null && start > today;
    const active = signed && !upcoming && !expired && (end != null || !contract.ngayKetThuc);
    return {
      contract,
      start: start ?? end ?? missingDay,
      end: end ?? missingDay,
      signingDay: calendarDay(contract.ngayKyHopDong) ?? missingDay,
      signed,
      daysLeft,
      expired,
      upcoming,
      active,
    };
  });
  const comparePeriods = (a: (typeof periods)[number], b: (typeof periods)[number]) =>
    b.start - a.start || b.end - a.end || b.signingDay - a.signingDay;
  const newestFirst = periods.sort(
    (a, b) => comparePeriods(a, b) || b.contract.id.localeCompare(a.contract.id),
  );
  const selected =
    newestFirst.find((period) => period.active) ??
    newestFirst.find((period) => period.signed && period.upcoming && !period.expired) ??
    newestFirst.find((period) => period.expired) ??
    newestFirst[0];
  if (!selected) return undefined;

  const laterContracts = newestFirst.filter((period) => comparePeriods(period, selected) < 0);
  const hasSignedReplacement = laterContracts.some((period) => period.signed && !period.expired);
  const canRenew =
    (selected.expired || (selected.active && selected.daysLeft != null && selected.daysLeft <= 15)) &&
    !hasSignedReplacement;

  return {
    ...selected,
    expiring: selected.active && selected.daysLeft != null && selected.daysLeft <= 30,
    canRenew,
  };
}
