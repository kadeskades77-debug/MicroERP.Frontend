import type {
  EmployeeEvaluationStatus,
  EvaluationReportPeriod,
  FinalRate,
} from "./employeeEvaluation.types";

// =========================================================
// Report Filter DTOs
// =========================================================

export interface EmployeeEvaluationReportFilterDto {
  year: number;
  period: EvaluationReportPeriod;
  month?: number;
  quarter?: number;
  halfYear?: number;
  departmentId?: number;
  status?: EmployeeEvaluationStatus;
  pageNumber: number;
  pageSize: number;
}

export interface EmployeeEvaluationHistoryReportFilterDto {
  employeeId: number;
  year: number;
  period: EvaluationReportPeriod;
  month?: number;
  quarter?: number;
  halfYear?: number;
  pageNumber: number;
  pageSize: number;
}

export interface EmployeeEvaluationMonthlyReportFilterDto {
  employeeId: number;
  year: number;
  month: number;
  pageNumber: number;
  pageSize: number;
}

export interface EmployeeEvaluationDepartmentReportFilterDto {
  departmentId: number;
  year: number;
  period: EvaluationReportPeriod;
  month?: number;
  quarter?: number;
  halfYear?: number;
  status?: EmployeeEvaluationStatus;
  pageNumber: number;
  pageSize: number;
}

// =========================================================
// Report Row / Result DTOs
// =========================================================

export interface AllEmployeeReportRowDto {
  employeeId: number;
  employeeName: string;
  departmentName: string;
  periodLabel: string;
  totalScore: number;
  finalRate: FinalRate;
  status: EmployeeEvaluationStatus;
}

export interface HistoryReportRowDto {
  year: number;
  month: number;
  periodLabel: string;
  totalScore: number;
  finalRate: FinalRate;
}

export interface EmployeeMonthlyEvaluationCriterionDto {
  criterionName: string;
  score: number;
  notes?: string | null;
}

export interface EmployeeMonthlyReportDto {
  employeeName: string;
  departmentName: string;
  periodName: string;
  totalScore: number;
  finalRate: FinalRate;
  status: EmployeeEvaluationStatus;
  items: EmployeeMonthlyEvaluationCriterionDto[];
}

export interface DepartmentReportRowDto {
  employeeId: number;
  employeeName: string;
  totalScore: number;
  finalRate: FinalRate;
  status: EmployeeEvaluationStatus;
}

// =========================================================
// Shared Period Filter Values
// =========================================================

export interface ReportPeriodFilterValues {
  year: number;
  period: EvaluationReportPeriod;
  month?: number;
  quarter?: number;
  halfYear?: number;
}
