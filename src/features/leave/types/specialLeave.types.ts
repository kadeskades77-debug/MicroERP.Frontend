export const SpecialLeaveType = {
  Unknown: 0,
  Maternity: 5,
  Paternity: 6,
  BereavementFirstDegree: 7,
  BereavementSecondDegree: 8,
  Marriage: 9,
} as const;

export type SpecialLeaveType =
  (typeof SpecialLeaveType)[keyof typeof SpecialLeaveType];

export const SpecialLeaveStatus = {
  Unknown: 0,
  Pending: 1,
  Approved: 2,
  Rejected: 3,
  Cancelled: 4,
} as const;

export type SpecialLeaveStatus =
  (typeof SpecialLeaveStatus)[keyof typeof SpecialLeaveStatus];

export interface SpecialLeaveDto {
  id: number;
  employeeId: number;
  employeeName: string;
  typeId: number;
  type: string;
  startDate: string;
  endDate: string;
  totalDays: number;
  statusId: number;
  status: string;
  reason: string | null;
  attachmentPath: string | null;
  rejectionReason: string | null;
  approvedByUserName: string | null;
  approvedOn: string | null;
  rejectedByUserName: string | null;
  rejectedOn: string | null;
}

export interface CreateSpecialLeaveDto {
  type: SpecialLeaveType;
  startDate: string;
  reason?: string;
}

export interface SpecialLeaveReportFilterDto {
  employeeId?: number;
  departmentId?: number;
  type?: SpecialLeaveType;
  status?: SpecialLeaveStatus;
  year?: number;
  fromDate?: string;
  toDate?: string;
}

export interface SpecialLeaveReportDto {
  leaveId: number;
  employeeId: number;
  employeeName: string;
  department: string;
  type: SpecialLeaveType;
  startDate: string;
  endDate: string;
  totalDays: number;
  status: SpecialLeaveStatus;
  reason: string | null;
  approvedOn: string | null;
}

export interface SpecialLeaveSummaryDto {
  totalRequests: number;
  approved: number;
  pending: number;
  rejected: number;
  cancelled: number;
  totalDays: number;
}
