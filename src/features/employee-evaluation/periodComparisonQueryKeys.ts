import { employeeEvaluationReportKeys } from "./report-query-keys";
import type { PeriodComparisonFilterDto } from "./types/overviewPeriodComparison.types";

// =========================================================
// Period Comparison (PC) query keys — rooted at the shared
// employeeEvaluationReports key family (reused by import, not
// modified) so PC keys stay additive and namespaced, exactly
// like the DP departmentSummary keys.
// =========================================================

export const periodComparisonKeys = {
  all: employeeEvaluationReportKeys.all,
  periodComparison: (filter: PeriodComparisonFilterDto) =>
    [
      ...employeeEvaluationReportKeys.all,
      "periodComparison",
      filter,
    ] as const,
} as const;
