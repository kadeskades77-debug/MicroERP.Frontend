import type {
  EvaluationRankingType,
  EvaluationRankingTypeValue,
  EvaluationReportPeriod,
} from "../types/employeeEvaluation.types";

/**
 * Closed period supplied by the host report page (props only — this feature
 * never selects its own period/department).
 */
export interface TopLowPeriodFilter {
  period: EvaluationReportPeriod;
  year: number;
  /** Required when period === Monthly. */
  month?: number;
  /** Required when period === Quarterly. */
  quarter?: number;
  /** Required when period === HalfYearly. */
  halfYear?: number;
}

export interface TopLowReportProps {
  appliedPeriod: TopLowPeriodFilter | null;
  /** null/undefined = All Departments. */
  appliedDepartmentId?: number | null;
}

/** Wire shape of `TopLowRankingItemDto` (backend contract). */
export interface TopLowRankingItem {
  employeeId: number;
  employeeName: string;
  departmentId: number;
  departmentName: string;
  departmentNameAr: string;
  score: number;
  rank: number;
  type: EvaluationRankingTypeValue;
}

/** Shared filter sent with every ranking/export request. */
export interface TopLowFilterParams extends TopLowPeriodFilter {
  departmentId?: number;
  count: number;
}

export interface TopLowRankingParams extends TopLowFilterParams {
  type: EvaluationRankingType;
}

export type TopLowView = "both" | "top" | "low";
export type TopLowExportKind = "top" | "low" | "combined";
