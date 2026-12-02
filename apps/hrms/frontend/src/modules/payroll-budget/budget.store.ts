import { ref } from 'vue';
import { payrollMonth } from '@/views/payroll/payroll-preview';
import {
  canTransition,
  canWrite,
  createDocument,
  latestVersion,
  sampleEmployees,
  seedDocuments,
  validateEmployees,
  type BudgetAction,
  type BudgetDocument,
  type BudgetRole,
  type BudgetVersion,
} from './budget';

const storageKey = 'hrms-payroll-budget-prototype-v1';
function read(): BudgetDocument[] {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
    if (
      Array.isArray(saved) &&
      saved.every(
        (doc) =>
          typeof doc.id === 'string' &&
          /^\d{4}-\d{2}$/.test(doc.period) &&
          Array.isArray(doc.versions) &&
          doc.versions.length,
      )
    )
      return saved;
  } catch {
    /* Browser storage is optional until the first write. */
  }
  return seedDocuments();
}
const documents = ref<BudgetDocument[]>(read());
const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value));
function commit(next: BudgetDocument[]) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(next));
  } catch {
    throw new Error('Không thể lưu prototype trên trình duyệt. Vui lòng kiểm tra quyền lưu trữ.');
  }
  documents.value = next;
}
function selected(id: string, number?: number) {
  const doc = documents.value.find((item) => item.id === id);
  if (!doc) throw new Error('Không tìm thấy hồ sơ dự toán mẫu.');
  const version =
    number == null ? latestVersion(doc) : doc.versions.find((item) => item.number === number);
  if (!version) throw new Error('Không tìm thấy phiên bản dự toán.');
  return { doc, version };
}
function mutate(
  id: string,
  number: number,
  apply: (doc: BudgetDocument, version: BudgetVersion) => void,
) {
  const next = clone(documents.value);
  const doc = next.find((item) => item.id === id);
  const version = doc?.versions.find((item) => item.number === number);
  if (!doc || !version) throw new Error('Không tìm thấy phiên bản dự toán.');
  apply(doc, version);
  commit(next);
  return doc;
}
export function useBudgetPrototype() {
  return {
    documents,
    selected,
    save(period: string, source: 'complete' | 'issues', calculate: boolean) {
      if (period !== payrollMonth())
        throw new Error('Chỉ được lập hoặc tính lại dự toán của kỳ hiện tại.');
      const existing = documents.value.find((doc) => doc.period === period);
      const doc = existing ? clone(existing) : createDocument(period);
      const version = latestVersion(doc);
      if (!canWrite(doc, version))
        throw new Error('Phiên bản đã khóa. Hãy tạo phiên bản điều chỉnh.');
      version.source = source;
      if (calculate) {
        version.employees = sampleEmployees(period, source);
        version.issues = validateEmployees(version.employees);
        version.calculated = true;
      } else if (source !== (existing ? latestVersion(existing).source : source)) {
        version.employees = [];
        version.issues = [];
        version.calculated = false;
      }
      version.status = 'DRAFT';
      version.history.push({
        at: new Date().toISOString(),
        actor: 'HR',
        message: calculate
          ? 'Tính dự toán theo giả định và dữ liệu mẫu.'
          : 'Lưu bản nháp prototype.',
      });
      commit(
        existing
          ? documents.value.map((item) => (item.id === doc.id ? doc : item))
          : [doc, ...documents.value],
      );
      return doc;
    },
    adjust(id: string) {
      const { doc, version } = selected(id);
      if (doc.period !== payrollMonth() || version.status !== 'APPROVED')
        throw new Error('Chỉ điều chỉnh bản đã duyệt của kỳ hiện tại.');
      const next = clone(doc);
      const draft = clone(version);
      draft.number = Math.max(...doc.versions.map((item) => item.number)) + 1;
      draft.status = 'DRAFT';
      draft.createdAt = new Date().toISOString();
      draft.history = [
        {
          at: draft.createdAt,
          actor: 'HR',
          message:
            'Tạo phiên bản điều chỉnh từ bản ' + version.number + '. Bản đã duyệt được giữ nguyên.',
        },
      ];
      next.versions.push(draft);
      commit(documents.value.map((item) => (item.id === id ? next : item)));
      return next;
    },
    transition(id: string, number: number, action: BudgetAction, role: BudgetRole, reason = '') {
      return mutate(id, number, (doc, version) => {
        if (!canTransition(doc, version, action, role))
          throw new Error('Thao tác không hợp lệ với vai trò, kỳ hoặc trạng thái hiện tại.');
        if (['return', 'reject', 'cancel'].includes(action) && !reason.trim())
          throw new Error('Vui lòng nhập lý do.');
        const targets = {
          submit: 'SUBMITTED',
          review: 'REVIEWED',
          approve: 'APPROVED',
          return: 'RETURNED',
          reject: 'REJECTED',
          cancel: 'CANCELLED',
        } as const;
        version.status = targets[action];
        const messages = {
          submit: 'HR trình dự toán',
          review: 'Kế toán xác nhận thẩm định',
          approve: 'Owner duyệt dự toán',
          return: 'Yêu cầu chỉnh sửa',
          reject: 'Từ chối dự toán',
          cancel: 'Hủy bản nháp',
        };
        version.history.push({
          at: new Date().toISOString(),
          actor: role,
          message: messages[action] + (reason.trim() ? ': ' + reason.trim() : '.'),
        });
      });
    },
  };
}
