import type { EvaluationReportPeriod } from "./employeeEvaluation.types";

// =========================================================
// Overview Coverage Filter DTO
// =========================================================

export interface OverviewCoverageFilterDto {
  year: number;
  period: EvaluationReportPeriod;
  month?: number;
  quarter?: number;
  halfYear?: number;
}

// =========================================================
// Overview Coverage DTO
// =========================================================

export interface OverviewCoverageDto {
  eligibleEmployees: number;
  closedPeriodsInScope: number;
  opportunities: number;
  coveredOpportunities: number;
  completionRate: number | null;
  uniqueEmployeesEvaluated: number;
}
