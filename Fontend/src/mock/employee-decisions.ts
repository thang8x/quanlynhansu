import type { DecisionEmployee, EmployeeDecision, DecisionStatus } from '@/types/employee-decision';
import {
  clone,
  decisionToday,
  transitionDecision,
} from '@/modules/employee-decisions/decision-domain';
export const decisionEmployees: DecisionEmployee[] = [
  {
    id: '070001',
    name: 'Nguyễn Văn An',
    contract: 'Không xác định TH',
    state: 'Đang làm việc',
    snapshot: {
      department: 'Lễ tân',
      position: 'Nhân viên',
      components: { BASE: 10500000, POSITION: 0, LANGUAGE: 1000000 },
    },
  },
  {
    id: '070003',
    name: 'Lê Văn Cường',
    contract: 'Không xác định TH',
    state: 'Đang làm việc',
    snapshot: {
      department: 'Nhà hàng',
      position: 'Giám sát',
      components: { BASE: 16500000, POSITION: 2500000, LANGUAGE: 0 },
    },
  },
  {
    id: '070008',
    name: 'Bùi Ngọc Lan',
    contract: 'Không xác định TH',
    state: 'Đang làm việc',
    snapshot: {
      department: 'Lễ tân',
      position: 'Giám sát Lễ tân',
      components: { BASE: 16000000, POSITION: 2500000, LANGUAGE: 0 },
    },
  },
  {
    id: '070005',
    name: 'Hoàng Minh Đức',
    contract: 'Xác định TH 36T',
    state: 'Đang làm việc',
    snapshot: {
      department: 'Buồng phòng',
      position: 'Tổ trưởng',
      components: { BASE: 15000000, POSITION: 2000000, LANGUAGE: 0 },
    },
  },
  {
    id: '070002',
    name: 'Trần Thị Bình',
    contract: 'Không xác định TH',
    state: 'Đang làm việc',
    snapshot: {
      department: 'Nhân sự',
      position: 'Nhân viên',
      components: { BASE: 14500000, POSITION: 0, LANGUAGE: 500000 },
    },
  },
  {
    id: '070004',
    name: 'Phạm Thị Dung',
    contract: 'Xác định TH 36T',
    state: 'Thử việc',
    snapshot: {
      department: 'Kế toán',
      position: 'Nhân viên',
      components: { BASE: 12000000, POSITION: 0, LANGUAGE: 0 },
    },
  },
];
export function emptyDecision(code: string, actorId: string, actorName: string): EmployeeDecision {
  const today = decisionToday();
  return {
    id: '',
    code,
    title: '',
    types: ['Quyết định tổng hợp'],
    date: today,
    effectiveDate: today,
    reason: '',
    content: '',
    creator: actorName,
    creatorId: actorId,
    status: 'Draft',
    scope: 'departments',
    departments: ['Lễ tân', 'Nhà hàng'],
    positions: [],
    contractType: '',
    employeeState: 'Đang làm việc',
    changes: [],
    approvals: [],
    attachments: [],
    events: [],
    revision: 0,
  };
}
export function seedDecisions(): EmployeeDecision[] {
  const titles = [
    'Điều chuyển & bổ nhiệm Giám sát Lễ tân Q4',
    'Điều chỉnh lương định kỳ Khối Ẩm thực (F&B)',
    'Bổ nhiệm Bếp phó & Điều chỉnh phụ cấp',
    'Phụ cấp trách nhiệm Tổ trưởng Buồng phòng',
    'Điều chuyển nhân sự Lễ tân sang Kinh doanh',
    'Điều chỉnh lương & BHXH Khối Kỹ thuật',
    'Dự thảo điều chỉnh lương khối Spa & Wellness',
    'Dự thảo bổ nhiệm Trưởng ca Nhà hàng',
    'Đề xuất tăng phụ cấp đột xuất Bộ phận Kế toán',
  ];
  const statuses: DecisionStatus[] = [
    'PendingHOD',
    'PendingHR',
    'PendingBOD',
    'PendingIssue',
    'Issued',
    'Issued',
    'Draft',
    'Draft',
    'Rejected',
  ];
  const codes = [18, 17, 16, 15, 14, 13, 19, 20, 12];
  const actor = { id: 'demo-hr', name: 'Nguyễn Minh Tú · Mẫu', role: 'Admin' as const };
  return titles.map((title, index) => {
    const doc = emptyDecision(
      'QĐ-2026-' + String(codes[index]).padStart(3, '0'),
      'demo-hr',
      'Nguyễn Minh Tú',
    );
    doc.id = 'decision-' + codes[index];
    doc.title = title;
    doc.types = [
      [
        'Quyết định tổng hợp',
        'Điều chỉnh lương',
        'Bổ nhiệm chức vụ',
        'Điều chỉnh phụ cấp',
        'Điều chuyển công tác',
        'Điều chỉnh chế độ nhân sự',
        'Điều chỉnh lương',
        'Bổ nhiệm chức vụ',
        'Điều chỉnh phụ cấp',
      ][index],
    ];
    doc.date = index >= 4 && index <= 5 ? '2026-10-20' : '2026-11-18';
    doc.effectiveDate = index >= 4 && index <= 5 ? '2026-11-01' : '2026-12-01';
    doc.reason = 'Tái cơ cấu nhân sự mùa cao điểm và ghi nhận kết quả đánh giá KPI.';
    doc.content = 'Điều chuyển, bổ nhiệm và điều chỉnh chế độ nhân sự theo danh sách đính kèm.';
    doc.departments = ['Lễ tân', 'Nhà hàng'];
    doc.changes = decisionEmployees
      .slice(0, 3)
      .map((employee, i) => ({
        employeeId: employee.id,
        before: clone(employee.snapshot),
        after: {
          ...clone(employee.snapshot),
          position: i === 0 ? 'Giám sát Lễ tân' : employee.snapshot.position,
          department: i === 2 ? 'Kinh doanh' : employee.snapshot.department,
          components: {
            ...employee.snapshot.components,
            BASE: employee.snapshot.components.BASE + [3000000, 1700000, 2000000][i],
            POSITION: i === 0 ? 2500000 : employee.snapshot.components.POSITION,
          },
        },
        effectiveDate: doc.effectiveDate,
      }));
    doc.events = [
      {
        at: doc.date + 'T09:15:00+07:00',
        actor: doc.creator,
        action: 'create',
        comment: 'Hồ sơ minh họa từ thiết kế Stitch.',
      },
    ];
    const desired = statuses[index];
    if (desired !== 'Draft') {
      transitionDecision(doc, 'submit', actor);
      while (
        ![desired === 'Rejected' ? 'PendingBOD' : desired, 'PendingIssue'].includes(doc.status) &&
        doc.status !== 'Rejected'
      )
        transitionDecision(doc, 'approve', actor);
      if (desired === 'Rejected')
        transitionDecision(doc, 'reject', actor, 'Chưa đủ ngân sách phụ cấp của kỳ (mẫu).');
      if (desired === 'Issued') {
        doc.status = 'Issued';
        doc.issueDate = doc.date;
        doc.officialCode = doc.code + '/GH-HR';
        doc.signer = 'Lê Hoàng Nam · Mẫu';
      }
    }
    return doc;
  });
}
