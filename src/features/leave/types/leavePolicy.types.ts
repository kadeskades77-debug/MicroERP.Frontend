import type { LeaveType } from "./leave.types";

export interface LeavePolicyDto {
  id: number;
  leaveTypeId: number;
  leaveType: LeaveType;
  leaveTypeName: string;
  daysPerMonth: number;
  maximumDaysPerYear: number;
  maximumDaysPerRequest: number;
  allowNegativeBalance: boolean;
  maxNegativeDays: number;
  requiresBalance: boolean;
  isActive: boolean;
}

export interface CreateAnnualOrSickLeavePolicyDto {
  leaveType: LeaveType;
  daysPerMonth: number;
  allowNegativeBalance: boolean;
  maxNegativeDays: number;
}

export interface CreateEmergencyLeavePolicyDto {
  leaveType: LeaveType;
  maximumDaysPerYear: number;
}

export interface CreateUnpaidLeavePolicyDto {
  leaveType: LeaveType;
}

export interface CreateSpecialLeavePolicyDto {
  leaveType: LeaveType;
  maximumDaysPerRequest: number;
}

export type CreateLeavePolicyDto =
  | CreateAnnualOrSickLeavePolicyDto
  | CreateEmergencyLeavePolicyDto
  | CreateUnpaidLeavePolicyDto
  | CreateSpecialLeavePolicyDto;

export interface UpdateLeavePolicyDto {
  daysPerMonth?: number;
  maximumDaysPerYear?: number;
  maximumDaysPerRequest?: number;
  allowNegativeBalance?: boolean;
  maxNegativeDays?: number;
  isActive: boolean;
}

export type RecalculationChangeType =
  | "Increase"
  | "Decrease"
  | "Unchanged"
  | "MissingBalanceRow";

export interface RecalculationImpactRowDto {
  employeeId: number;
  employeeName: string;
  year: number;
  hasBalanceRow: boolean;
  currentTotalDays: number | null;
  usedDays: number | null;
  currentRemainingDays: number | null;
  newEntitlement: number;
  newTotalDays: number | null;
  newRemainingDays: number | null;
  changeType: RecalculationChangeType;
}

export interface RecalculationPreviewDto {
  policyId: number;
  leaveTypeId: number;
  leaveType: string;
  leaveTypeName: string;
  year: number;
  isRecalculationApplicable: boolean;
  message: string;
  previewToken: string;
  generatedOn: string;
  hasChanges: boolean;
  employeeCount: number;
  affectedRowCount: number;
  changedRowCount: number;
  unchangedRowCount: number;
  missingRowReportCount: number;
  skippedRowCount: number;
  rows: RecalculationImpactRowDto[];
}

export interface RecalculationApplyDto {
  previewToken: string;
  confirmApply: boolean;
}

export interface RecalculationApplyResultDto {
  policyId: number;
  leaveTypeId: number;
  leaveType: string;
  year: number;
  referenceDate: string;
  employeeCount: number;
  processedRowCount: number;
  changedRowCount: number;
  skippedRowCount: number;
  missingRowReportCount: number;
  result: string;
}
