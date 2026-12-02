import type {
  DecisionActor,
  DecisionAction,
  EmployeeDecision,
  EmploymentSnapshot,
  DecisionStatus,
  SalaryComponentDefinition,
} from '@/types/employee-decision';
export const decisionStatusLabels: Record<DecisionStatus, string> = {
  Draft: 'Bản nháp',
  PendingHOD: 'Chờ HOD',
  PendingHR: 'Chờ phê duyệt',
  PendingBOD: 'Chờ BGĐ',
  PendingIssue: 'Đã duyệt',
  Issued: 'Đã ban hành',
  Returned: 'Điều chỉnh quyết định',
  Rejected: 'Từ chối',
  Cancelled: 'Đã hủy',
};
export const decisionPhaseStatusLabels: Partial<Record<DecisionStatus, string>> = {
  Draft: 'Nháp (01)',
  PendingHR: 'Chờ phê duyệt (02)',
  Returned: 'Điều chỉnh (03)',
  PendingIssue: 'Đã duyệt (04)',
  Issued: 'Ban hành (05)',
  Cancelled: 'Hủy (99)',
};
export const decisionTypes = [
  'Quyết định tổng hợp',
  'Điều chuyển công tác',
  'Bổ nhiệm chức vụ',
  'Miễn nhiệm chức vụ',
  'Điều chỉnh lương',
  'Điều chỉnh phụ cấp',
  'Điều chỉnh chế độ nhân sự',
];
export const salaryComponents: SalaryComponentDefinition[] = [
  { code: 'BASE', label: 'Lương cơ bản', insurance: true },
  { code: 'POSITION', label: 'Phụ cấp chức vụ', insurance: true },
  { code: 'LANGUAGE', label: 'Phụ cấp ngoại ngữ', insurance: false },
  { code: 'MEAL', label: 'Phụ cấp ăn ca', insurance: false },
];
export const departmentCatalog = [
  'Lễ tân',
  'Nhà hàng',
  'Bếp',
  'Buồng phòng',
  'Kỹ thuật',
  'Spa',
  'Kế toán',
  'Nhân sự',
  'Kinh doanh',
];
export const positionCatalog = [
  'Nhân viên',
  'Tổ trưởng',
  'Giám sát',
  'Giám sát Lễ tân',
  'Bếp phó',
  'Trưởng ca',
  'Chuyên viên Kinh doanh',
];
export const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value));
export function decisionToday(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Bangkok',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  return ['year', 'month', 'day']
    .map((type) => parts.find((part) => part.type === type)!.value)
    .join('-');
}
export function validDecisionDate(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const value = new Date(date + 'T00:00:00Z');
  return !Number.isNaN(value.getTime()) && value.toISOString().slice(0, 10) === date;
}
export const decisionDate = (date: string) =>
  date ? date.slice(0, 10).split('-').reverse().join('/') : '—';
export const decisionMoney = (amount: number) =>
  Number.isFinite(amount)
    ? new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 }).format(amount) + ' ₫'
    : '—';
export const snapshotIncome = (snapshot: EmploymentSnapshot) =>
  snapshot.hasPercentage
    ? NaN
    : Object.values(snapshot.components).reduce((sum, value) => sum + value, 0);
export const snapshotInsurance = (snapshot: EmploymentSnapshot) =>
  snapshot.hasPercentage
    ? NaN
    : snapshot.insuranceCodes
      ? snapshot.insuranceCodes.reduce((sum, code) => sum + (snapshot.components[code] || 0), 0)
      : salaryComponents
          .filter((item) => item.insurance)
          .reduce((sum, item) => sum + (snapshot.components[item.code] || 0), 0);
export const incomeDelta = (decision: EmployeeDecision) => {
  if (decision.apiStatus) {
    const rows = decision.changes.flatMap((row) => row.salaryDetails || []);
    if (
      rows.some((row) => row.cachTinhCu !== 'CO_DINH' || row.cachTinhMoi !== 'CO_DINH') ||
      new Set(rows.map((row) => row.ngayBatDau + '|' + (row.ngayKetThuc || ''))).size > 1
    )
      return NaN;
    return rows.reduce((sum, row) => sum + row.giaTriMoi - row.giaTriCu, 0);
  }
  return decision.changes.reduce(
    (sum, row) => sum + snapshotIncome(row.after) - snapshotIncome(row.before),
    0,
  );
};
export const insuranceDelta = (decision: EmployeeDecision) =>
  decision.changes.reduce(
    (sum, row) => sum + snapshotInsurance(row.after) - snapshotInsurance(row.before),
    0,
  );
export function validateDecision(decision: EmployeeDecision, step = 6): string[] {
  const errors: string[] = [];
  if (!decision.title.trim()) errors.push('Vui lòng nhập tên quyết định.');
  if (
    decision.types.length !== 1 ||
    !decision.types[0]?.trim() ||
    (decision.typeCode !== undefined
      ? !/^09\S*$/.test(decision.typeCode)
      : !decisionTypes.includes(decision.types[0]))
  )
    errors.push('Chọn đúng một loại quyết định.');
  if (!validDecisionDate(decision.date) || !validDecisionDate(decision.effectiveDate))
    errors.push('Ngày quyết định và ngày hiệu lực phải hợp lệ.');
  else if (decision.effectiveDate < decision.date)
    errors.push('Ngày hiệu lực không được trước ngày quyết định.');
  if (step >= 2 && decision.scope === 'departments' && !decision.departments.length)
    errors.push('Chọn ít nhất một bộ phận áp dụng.');
  if (step >= 3 && !decision.changes.length) errors.push('Chọn ít nhất một nhân viên.');
  if (step >= 4)
    for (const change of decision.changes) {
      if (!change.after.department || (!change.after.position && change.jobChangeType !== 'M'))
        errors.push(change.employeeId + ': thiếu bộ phận hoặc chức vụ mới.');
      if (
        !validDecisionDate(change.effectiveDate) ||
        change.effectiveDate < (decision.apiStatus ? decision.effectiveDate : decision.date)
      )
        errors.push(change.employeeId + ': ngày hiệu lực không hợp lệ.');
      if (
        !decision.apiStatus &&
        Object.keys(change.after.components).some(
          (code) => !salaryComponents.some((item) => item.code === code),
        )
      )
        errors.push(change.employeeId + ': thành phần lương chưa có trong cấu hình mẫu.');
      if (
        Object.values(change.after.components).some(
          (value) => !Number.isFinite(value) || value < 0,
        ) ||
        (!decision.apiStatus && !(change.after.components.BASE > 0))
      )
        errors.push(change.employeeId + ': lương và phụ cấp phải hợp lệ, lương cơ bản lớn hơn 0.');
      if (
        decision.scope === 'departments' &&
        !decision.departments.includes(change.before.department) &&
        !change.exceptionReason?.trim()
      )
        errors.push(change.employeeId + ': ngoài phạm vi bộ phận đã chọn.');
    }
  if (new Set(decision.changes.map((row) => row.employeeId)).size !== decision.changes.length)
    errors.push('Danh sách nhân viên bị trùng.');
  return [...new Set(errors)];
}
export function canDecisionAction(
  decision: EmployeeDecision,
  action: DecisionAction,
  actor: DecisionActor,
) {
  const hr = ['Admin', 'HR Manager', 'HR Staff'].includes(actor.role);
  if (decision.apiStatus) {
    const own = actor.role !== 'HR Staff' || actor.id === decision.creatorId;
    if (action === 'edit') return hr && own && ['01', '03'].includes(decision.apiStatus);
    if (action === 'delete') return hr && own && decision.apiStatus !== '99';
    if (action === 'submit') return hr && own && ['01', '03'].includes(decision.apiStatus);
    if (action === 'issue') return hr && decision.apiStatus === '04';
    if (action === 'approve')
      return ['Admin', 'Owner', 'HR Manager'].includes(actor.role) && decision.apiStatus === '02';
    if (action === 'return')
      return (
        ['Admin', 'Owner', 'HR Manager'].includes(actor.role) &&
        ['02', '04'].includes(decision.apiStatus)
      );
    if (action === 'reject') return hr && own && decision.apiStatus !== '99';
    return false;
  }

  if (action === 'delete' && decision.status !== 'Draft') return false;
  if (['edit', 'delete', 'submit'].includes(action))
    return (
      hr &&
      ['Draft', 'Returned'].includes(decision.status) &&
      (actor.role !== 'HR Staff' || decision.creatorId === actor.id)
    );
  if (action === 'issue') return hr && decision.status === 'PendingIssue';
  const pending = decision.approvals.find((item) => item.state === 'Waiting');
  if (!pending || !['PendingHOD', 'PendingHR', 'PendingBOD'].includes(decision.status))
    return false;
  return (
    actor.role === 'Admin' ||
    (actor.role === pending.role &&
      (pending.role !== 'HOD' || (!!actor.department && actor.department === pending.department)))
  );
}
export function pendingStatus(decision: EmployeeDecision): DecisionStatus {
  const pending = decision.approvals.find((item) => item.state === 'Waiting');
  return !pending
    ? 'PendingIssue'
    : pending.role === 'HOD'
      ? 'PendingHOD'
      : pending.role === 'Owner'
        ? 'PendingBOD'
        : 'PendingHR';
}
export function transitionDecision(
  decision: EmployeeDecision,
  action: 'submit' | 'approve' | 'return' | 'reject',
  actor: DecisionActor,
  comment = '',
) {
  if (!canDecisionAction(decision, action, actor))
    throw new Error('Không có quyền hoặc trạng thái quyết định không còn phù hợp.');
  if (action === 'submit') {
    const issues = validateDecision(decision);
    if (issues.length) throw new Error(issues.join(' '));
    const departments = [...new Set(decision.changes.map((change) => change.before.department))];
    decision.approvals = [
      ...departments.map((department) => ({
        role: 'HOD' as const,
        department,
        state: 'Waiting' as const,
      })),
      { role: 'HR Manager', state: 'Waiting' },
      { role: 'Owner', state: 'Waiting' },
    ];
    decision.status = 'PendingHOD';
  } else if (action === 'approve') {
    const pending = decision.approvals.find((item) => item.state === 'Waiting')!;
    pending.state = 'Approved';
    pending.actor = actor.name;
    pending.at = new Date().toISOString();
    pending.comment = comment.trim();
    decision.status = pendingStatus(decision);
  } else {
    if (!comment.trim()) throw new Error('Vui lòng nhập lý do trả lại hoặc từ chối.');
    decision.status = action === 'return' ? 'Returned' : 'Rejected';
  }
  decision.events.push({
    at: new Date().toISOString(),
    actor: actor.name,
    action,
    comment: comment.trim(),
  });
  decision.revision++;
}
