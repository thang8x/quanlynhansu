import type { DecisionAppointmentDto, DecisionSalaryDto } from './decision-api';
export type DecisionStatus =
  | 'Draft'
  | 'PendingHOD'
  | 'PendingHR'
  | 'PendingBOD'
  | 'PendingIssue'
  | 'Issued'
  | 'Returned'
  | 'Rejected'
  | 'Cancelled';
export type DecisionRole = 'Admin' | 'Owner' | 'HR Manager' | 'HR Staff' | 'HOD' | 'Staff';
export interface DecisionActor {
  id: string;
  name: string;
  role: DecisionRole;
  department?: string;
}
export interface SalaryComponentDefinition {
  code: string;
  label: string;
  insurance: boolean;
}
export interface EmploymentSnapshot {
  insuranceCodes?: string[];
  hasPercentage?: boolean;
  departmentCode?: string;
  positionCode?: string;
  department: string;
  position: string;
  components: Record<string, number>;
}
export interface DecisionEmployee {
  salaryLoaded?: boolean;
  id: string;
  name: string;
  contract: string;
  state: string;
  snapshot: EmploymentSnapshot;
}
export interface EmployeeDecisionChange {
  jobChangeType?: string;
  sourceType?: string;
  exceptionReason?: string;
  salaryDetails?: DecisionSalaryDto[];
  appointmentDetails?: DecisionAppointmentDto[];
  employee?: DecisionEmployee;
  employeeId: string;
  before: EmploymentSnapshot;
  after: EmploymentSnapshot;
  effectiveDate: string;
}
export interface DecisionApproval {
  role: 'HOD' | 'HR Manager' | 'Owner';
  department?: string;
  state: 'Waiting' | 'Approved';
  actor?: string;
  at?: string;
  comment?: string;
}
export interface DecisionAttachment {
  id: string;
  name: string;
  bytes: number;
  data?: string;
}
export interface DecisionEvent {
  at: string;
  actor: string;
  action: string;
  comment: string;
}
export interface EmployeeDecision {
  rowVersion?: string;
  apiStatus?: string;
  employeeCount?: number;
  detailLoaded?: boolean;
  id: string;
  code: string;
  title: string;
  types: string[];
  typeCode?: string;
  date: string;
  effectiveDate: string;
  reason: string;
  content: string;
  creator: string;
  creatorId: string;
  status: DecisionStatus;
  scope: 'hotel' | 'departments' | 'employees';
  selectionMethod?: string;
  departments: string[];
  positions: string[];
  contractType: string;
  employeeState: string;
  changes: EmployeeDecisionChange[];
  approvals: DecisionApproval[];
  attachments: DecisionAttachment[];
  events: DecisionEvent[];
  revision: number;
  officialCode?: string;
  issueDate?: string;
  signer?: string;
}
export type DecisionAction =
  'edit' | 'delete' | 'submit' | 'approve' | 'return' | 'reject' | 'issue';
