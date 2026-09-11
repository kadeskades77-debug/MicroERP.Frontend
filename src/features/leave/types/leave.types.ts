export const LeaveStatus = {
  Unknown: 0,
  Pending: 1,
  Approved: 2,
  Rejected: 3,
  Cancelled: 4,
} as const;

export type LeaveStatus = (typeof LeaveStatus)[keyof typeof LeaveStatus];

export const LeaveType = {
  Unknown: 0,
  Annual: 1,
  Sick: 2,
  Emergency: 3,
  Unpaid: 4,
  Maternity: 5,
  Paternity: 6,
  BereavementFirstDegree: 7,
  BereavementSecondDegree: 8,
  Marriage: 9,
} as const;

export type LeaveType = (typeof LeaveType)[keyof typeof LeaveType];

export interface LeaveSummaryDto {
  totalRequests: number;
  approved: number;
  pending: number;
  rejected: number;
  cancelled: number;
  totalDays: number;
  sickDays: number;
  emergencyDays: number;
  annualDays: number;
  unpaidDays: number;
}

export interface LeaveBalanceSummaryDto {
  totalEmployees: number;
  totalBalanceDays: number;
  usedDays: number;
  remainingDays: number;
}

export interface LeaveReportFilterDto {
  employeeId?: number;
  departmentId?: number;
  leaveType?: LeaveType;
  status?: LeaveStatus;
  year?: number;
  fromDate?: string;
  toDate?: string;
}

export interface LeaveBalanceReportFilterDto {
  employeeId?: number;
  departmentId?: number;
  leaveType?: LeaveType;
  year?: number;
}
