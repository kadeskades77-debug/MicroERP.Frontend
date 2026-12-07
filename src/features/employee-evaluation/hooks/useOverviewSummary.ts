import { useQuery } from "@tanstack/react-query";

import { getOverviewSummary } from "../api/employeeEvaluationReportsApi";
import { employeeEvaluationReportKeys } from "../report-query-keys";
import type { OverviewSummaryFilterDto } from "../types/overviewSummary.types";

/**
 * Summary KPIs for the Employee Evaluation Overview (template averages,
 * total evaluations, evaluated employees).
 *
 * Resolves with the **full `ApiResult<OverviewSummaryDto>` envelope**
 * (same as `useOverviewCoverage`) — read `query.data?.data` for the DTO.
 * The API function throws on `success: false`, so failures surface as
 * `query.isError` with an `Error(message)`.
 */
export function useOverviewSummary(
  filter: OverviewSummaryFilterDto,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: employeeEvaluationReportKeys.overviewSummary(filter),
    queryFn: () => getOverviewSummary(filter),
    enabled: options?.enabled,
    retry: false,
  });
}
