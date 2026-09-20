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

export interface LeaveBalanceDto {
  id: number;
  employeeId: number;
  employeeName: string;
  year: number;
  leaveTypeId: number;
  leaveType: string;
  totalDays: number;
  usedDays: number;
  remainingDays: number;
}

export interface LeaveListDto {
  id: number;
  employeeId: number;
  employeeName: string;
  leaveTypeId: number;
  leaveType: string;
  startDate: string;
  endDate: string;
  totalDays: number;
  statusId: number;
  status: string;
}

export interface LeaveDto {
  id: number;
  employeeId: number;
  employeeName: string;
  leaveTypeId: number;
  leaveType: string;
  startDate: string;
  endDate: string;
  totalDays: number;
  sickDays: number;
  emergencyDays: number;
  unpaidDays: number;
  statusId: number;
  status: string;
  reason: string | null;
  rejectionReason: string | null;
  hasWarning: boolean;
  warningMessage: string | null;
  approvedOn: string | null;
  rejectedOn: string | null;
  approvedByUserName: string | null;
  rejectedByUserName: string | null;
}

export interface CreateLeaveDto {
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  reason?: string;
}

export interface UpdateLeaveDto {
  leaveType?: LeaveType;
  startDate?: string;
  endDate?: string;
  reason?: string;
}

export interface RejectLeaveDto {
  rejectionReason: string;
}

export interface LeaveReportDto {
  leaveId: number;
  employeeId: number;
  employeeCode: string;
  employeeName: string;
  department: string;
  leaveType: LeaveType;
  status: LeaveStatus;
  startDate: string;
  endDate: string;
  totalDays: number;
  sickDays: number;
  emergencyDays: number;
  annualDays: number;
  unpaidDays: number;
  reason: string | null;
}

export interface LeaveBalanceReportDto {
  employeeId: number;
  employeeName: string;
  department: string;
  leaveType: LeaveType;
  year: number;
  totalDays: number;
  usedDays: number;
  remainingDays: number;
  usagePercentage: number;
}

export interface CreateLeaveBalanceDto {
  year: number;
  leaveTypeId: number;
  totalDays: number;
}

export interface UpdateLeaveBalanceDto {
  year?: number;
  leaveTypeId?: number;
  totalDays?: number;
}
