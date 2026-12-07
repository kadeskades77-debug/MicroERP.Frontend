import { employeeEvaluationReportKeys } from "./report-query-keys";
import type { OverviewDepartmentSummaryFilterDto } from "./types/overviewDepartmentSummary.types";

// =========================================================
// Department Summary (DP) query keys — rooted at the shared
// employeeEvaluationReports key family (reused by import,
// not modified) so DP keys stay additive and namespaced.
// =========================================================

export const departmentSummaryKeys = {
  all: employeeEvaluationReportKeys.all,
  overviewDepartmentSummary: (
    filter: OverviewDepartmentSummaryFilterDto,
  ) =>
    [
      ...employeeEvaluationReportKeys.all,
      "overviewDepartmentSummary",
      filter,
    ] as const,
} as const;
