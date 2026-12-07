import type {
  EmployeeEvaluationItemDto,
  CreateEmployeeEvaluationItemDto,
  UpdateEmployeeEvaluationItemDto,
} from "./employeeEvaluationItem.types";

// =========================================================
// Enums
// =========================================================

export const EmployeeEvaluationStatus = {
  Draft: 0,
  InProgress: 1,
  Submitted: 2,
  Approved: 3,
  Rejected: 4,
} as const;

export type EmployeeEvaluationStatus = (typeof EmployeeEvaluationStatus)[keyof typeof EmployeeEvaluationStatus];

export const FinalRate = {
  Poor: 0,
  Acceptable: 1,
  Good: 2,
  VeryGood: 3,
  Excellent: 4,
} as const;

export type FinalRate = (typeof FinalRate)[keyof typeof FinalRate];

export const EvaluationRankingType = {
  Top: 1,
  Low: 2,
} as const;

export type EvaluationRankingType = (typeof EvaluationRankingType)[keyof typeof EvaluationRankingType];

export type EvaluationRankingTypeValue = "Top" | "Low";

export const EvaluationReportPeriod = {
  Monthly: 1,
  Quarterly: 2,
  HalfYearly: 3,
  Yearly: 4,
} as const;

export type EvaluationReportPeriod = (typeof EvaluationReportPeriod)[keyof typeof EvaluationReportPeriod];

// =========================================================
// Detail DTO
// =========================================================

export interface EmployeeEvaluationDto {
  id: number;
  employeeId: number;
  employeeName: string;
  departmentName: string;
  evaluatorName: string;
  periodId: number;
  periodName: string;
  year: number;
  month: number;
  templateId: number;
  templateName: string;
  totalScore: number;
  finalRate: FinalRate;
  rejectedByName: string | null;
  rejectedOn: string | null;
  rejectionReason: string | null;
  approvedByName: string | null;
  approvedOn: string | null;
  status: EmployeeEvaluationStatus;
  items: EmployeeEvaluationItemDto[];
}

// =========================================================
// List DTO
// =========================================================

export interface EmployeeEvaluationListDto {
  id: number;
  employeeId: number;
  employeeName: string;
  evaluatorName: string;
  periodId: number;
  periodName: string;
  year: number;
  month: number;
  templateId: number;
  templateName: string;
  totalScore: number;
  finalRate: FinalRate;
  rejectedByName: string | null;
  rejectedOn: string | null;
  rejectionReason: string | null;
  approvedByName: string | null;
  approvedOn: string | null;
  status: EmployeeEvaluationStatus;
}

// =========================================================
// Create DTO
// =========================================================

export interface CreateEmployeeEvaluationDto {
  employeeId: number;
  periodId: number;
  templateId: number;
  items: CreateEmployeeEvaluationItemDto[];
}

// =========================================================
// Update DTO
// =========================================================

export interface UpdateEmployeeEvaluationDto {
  items: UpdateEmployeeEvaluationItemDto[];
}

// =========================================================
// Reject DTO
// =========================================================

export interface RejectEmployeeEvaluationDto {
  reason: string;
}

// =========================================================
// Bulk Create DTOs
// =========================================================

export interface BulkCreateEmployeeEvaluationItemDto {
  criterionId: number;
  score: number;
}

export interface BulkCreateEmployeeEvaluationEmployeeDto {
  employeeId: number;
  items: BulkCreateEmployeeEvaluationItemDto[];
}

export interface BulkCreateEmployeeEvaluationDto {
  periodId: number;
  templateId: number;
  employees: BulkCreateEmployeeEvaluationEmployeeDto[];
}

export interface BulkCreateEmployeeEvaluationItemResultDto {
  employeeId: number;
  employeeName: string;
  evaluationId: number | null;
  reason: string;
}

export interface BulkCreateEmployeeEvaluationResultDto {
  periodId: number;
  periodName: string;
  templateId: number;
  templateName: string;
  totalRequested: number;
  createdCount: number;
  skippedCount: number;
  created: BulkCreateEmployeeEvaluationItemResultDto[];
  skipped: BulkCreateEmployeeEvaluationItemResultDto[];
}

// =========================================================
// Filter DTO
// =========================================================

export interface EmployeeEvaluationFilterDto {
  employeeId?: number;
  evaluatorId?: string;
  templateId?: number;
  year?: number;
  month?: number;
  status?: EmployeeEvaluationStatus;
  finalRate?: FinalRate;
  pageNumber: number;
  pageSize: number;
}

// =========================================================
// Statistics DTO
// =========================================================

export interface EmployeeEvaluationStatisticsDto {
  totalEmployees: number;
  evaluatedEmployees: number;
  draftEvaluations: number;
  inProgressEvaluations: number;
  submittedEvaluations: number;
  approvedEvaluations: number;
  rejectedEvaluations: number;
  averageScore: number;
  highestScore: number;
  lowestScore: number;
  excellentEmployees: number;
  veryGoodEmployees: number;
  goodEmployees: number;
  acceptableEmployees: number;
  poorEmployees: number;
}

// =========================================================
// Ranking DTOs
// =========================================================

export interface EmployeeEvaluationRankingDto {
  employeeId: number;
  employeeName: string;
  departmentId: number;
  departmentName: string;
  departmentNameEn: string;
  departmentNameAr: string;
  year: number;
  month: number;
  templateName: string;
  totalScore: number;
  finalRate: FinalRate;
  status: EmployeeEvaluationStatus;
  type: EvaluationRankingTypeValue;
  rank: number;
}

export interface EvaluationRankingFilterDto {
  type: EvaluationRankingType;
  rankingCount?: number;
  departmentId?: number;
  year?: number;
  month?: number;
  groupByDepartment: boolean;
}

// =========================================================
// Excel Export Filter DTOs
// =========================================================

export interface EmployeeEvaluationExcelFilterDto {
  year: number;
  period: EvaluationReportPeriod;
  month?: number;
  quarter?: number;
  halfYear?: number;
  departmentId?: number;
  status?: EmployeeEvaluationStatus;
}

export interface EmployeeEvaluationHistoryExcelFilterDto {
  employeeId: number;
  year?: number;
  period: EvaluationReportPeriod;
  month?: number;
  quarter?: number;
  halfYear?: number;
}

export interface EmployeeMonthlyEvaluationExcelFilterDto {
  employeeId: number;
  year?: number;
  month: number;
}

export interface DepartmentEvaluationExcelFilterDto {
  departmentId: number;
  year: number;
  period: EvaluationReportPeriod;
  month?: number;
  quarter?: number;
  halfYear?: number;
  status?: EmployeeEvaluationStatus;
}
