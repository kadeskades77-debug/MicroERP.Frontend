import type { EvaluationReportPeriod } from "./employeeEvaluation.types";

// =========================================================
// Overview Summary Filter DTO
// =========================================================

export interface OverviewSummaryFilterDto {
  year: number;
  period: EvaluationReportPeriod;
  month?: number;
  quarter?: number;
  halfYear?: number;
  templateId?: number;
  departmentId?: number;
}

// =========================================================
// Overview Summary DTO
// =========================================================

export interface OverviewTemplateAverageDto {
  templateId: number;
  templateName: string | null;
  averageScore: number;
}

export interface OverviewSummaryDto {
  templateAverages: OverviewTemplateAverageDto[];
  totalEvaluations: number;
  evaluatedEmployees: number;
}
