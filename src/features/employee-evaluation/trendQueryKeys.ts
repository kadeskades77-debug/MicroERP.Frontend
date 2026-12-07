import { employeeEvaluationReportKeys } from "./report-query-keys";
import type { OverviewTrendFilterDto } from "./types/overviewTrend.types";

// =========================================================
// Trend query keys (Trend-owned). Composed on the existing
// shared query-key root (employeeEvaluationReportKeys.all)
// WITHOUT modifying shared infrastructure.
// =========================================================

export const overviewTrendKeys = {
  all: employeeEvaluationReportKeys.all,
  trend: (filter: OverviewTrendFilterDto) =>
    [...employeeEvaluationReportKeys.all, "overviewTrend", filter] as const,
} as const;
