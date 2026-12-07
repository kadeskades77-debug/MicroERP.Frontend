export const CarryForwardStatus = {
  Unknown: 0,
  Pending: 1,
  Approved: 2,
  Rejected: 3,
  Expired: 4,
} as const;

export type CarryForwardStatus =
  (typeof CarryForwardStatus)[keyof typeof CarryForwardStatus];

export interface CarryForwardDto {
  id: number;
  employeeId: number;
  employeeName: string;
  leaveTypeId: number;
  leaveType: string;
  sourceYear: number;
  targetYear: number;
  eligibleDays: number;
  statusId: number;
  status: string;
  approvedDays: number | null;
  consumedDays: number;
  expiredDays: number;
  remainingDays: number;
  validFrom: string;
  validTo: string;
  isExpired: boolean;
  approvedByUserId: string | null;
  approvedOn: string | null;
  rejectedByUserId: string | null;
  rejectedOn: string | null;
  rejectionReason: string | null;
  expiredOn: string | null;
  createdOn: string;
}

export interface CarryForwardListFilterDto {
  statusId?: number;
  sourceYear?: number;
  employeeId?: number;
}

export interface ApproveCarryForwardDto {
  approvedDays?: number | null;
}

export interface ApproveCarryForwardItemDto {
  id: number;
  approvedDays?: number | null;
}

export interface BulkApproveCarryForwardDto {
  items: ApproveCarryForwardItemDto[];
}

export interface RejectCarryForwardDto {
  rejectionReason: string;
}
