import type {
  EvaluationRankingType,
  EvaluationReportPeriod,
} from "./employeeEvaluation.types";

// =========================================================
// Overview Top/Low query filter (Group 5)
// A narrowed view of the legacy TopLowRankingParams: the
// Overview scope is the latest-closed period for ALL
// departments, so no departmentId. Count is PV4-bounded 1–5
// (default 5) and is owned per section by the UI. Reuses the
// existing /top-low/ranking endpoint unchanged (D1).
// =========================================================

export interface OverviewTopLowQueryFilter {
  period: EvaluationReportPeriod;
  year: number;
  month?: number;
  count: number;
  type: EvaluationRankingType;
}

// =========================================================
// Latest-closed-period scope supplied by the Overview page
// =========================================================

export type OverviewTopLowScope = { year: number; month: number } | null;
