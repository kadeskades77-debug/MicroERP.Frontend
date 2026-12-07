import type {
  EvaluationReportPeriod,
  FinalRate,
} from "./employeeEvaluation.types";

// =========================================================
// Overview Trend Filter DTO (Trend-owned; mirrors backend
// TrendReportFilterDto exactly — six selectors only: Year
// required, Period defaults to Monthly, Month/Quarter/HalfYear
// narrowing optional, DepartmentId optional. NO TemplateId,
// NO Status, NO From/To dates (D5), NO paging.)
// =========================================================

export interface OverviewTrendFilterDto {
  year: number;
  period: EvaluationReportPeriod;
  month?: number;
  quarter?: number;
  halfYear?: number;
  departmentId?: number;
}

// =========================================================
// Trend Point DTO (mirrors backend TrendPointDto — nine
// fields. averageScore/finalRate are null exactly when the
// cell holds no evaluations (P5 Option A — never a fabricated
// 0; a truthful computed 0 stays 0). evaluatedCount is the
// number of Approved ROWS in the cell. templateName is null
// ONLY when the template id cannot be resolved at all, with
// templateIsDeleted then false (E4).
// =========================================================

export interface TrendPointDto {
  year: number;
  month: number;
  periodLabel: string;
  templateId: number;
  templateName: string | null;
  templateIsDeleted: boolean;
  averageScore: number | null;
  evaluatedCount: number;
  finalRate: FinalRate | null;
}
