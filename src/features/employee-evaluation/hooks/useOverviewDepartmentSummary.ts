import { useQuery } from "@tanstack/react-query";

import { getDepartmentSummary } from "../api/departmentSummaryApi";
import { departmentSummaryKeys } from "../departmentSummaryQueryKeys";
import type { OverviewDepartmentSummaryFilterDto } from "../types/overviewDepartmentSummary.types";

/**
 * Department Summary (DP) rows for the Employee Evaluation Overview —
 * one row per {DepartmentId, TemplateId} pair across all departments
 * for the closed report scope, including zero-evaluation departments
 * (P5 Option A: EvaluatedCount = 0 with null AverageScore/FinalRate).
 *
 * Resolves with the **full `ApiResult<Row[]>` envelope** (same as
 * `useOverviewSummary` / `useOverviewCoverage`) — read
 * `query.data?.data` for the rows. The API function throws on
 * `success: false`, so failures surface as `query.isError` with an
 * `Error(message)`.
 */
export function useOverviewDepartmentSummary(
  filter: OverviewDepartmentSummaryFilterDto,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: departmentSummaryKeys.overviewDepartmentSummary(filter),
    queryFn: () => getDepartmentSummary(filter),
    enabled: options?.enabled,
    retry: false,
  });
}
