import type { LeaveType } from "./leave.types";

export interface LeavePolicyDto {
  id: number;
  leaveType: LeaveType;
  leaveTypeName: string;
  daysPerMonth: number;
  maxDaysPerYear: number;
  allowNegativeBalance: boolean;
  maxNegativeDays: number;
  requiresBalance: boolean;
  isActive: boolean;
}

export interface CreateLeavePolicyDto {
  leaveType: LeaveType;
  daysPerMonth: number;
  maxDaysPerYear: number;
  allowNegativeBalance: boolean;
  maxNegativeDays: number;
  requiresBalance: boolean;
}

export interface UpdateLeavePolicyDto {
  leaveType?: LeaveType;
  daysPerMonth?: number;
  maxDaysPerYear?: number;
  allowNegativeBalance?: boolean;
  maxNegativeDays?: number;
  requiresBalance?: boolean;
  isActive?: boolean;
}
