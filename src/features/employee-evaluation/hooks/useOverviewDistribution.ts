import { useQuery } from "@tanstack/react-query";

import { getOverviewDistribution } from "../api/employeeEvaluationReportsApi";
import { employeeEvaluationReportKeys } from "../report-query-keys";
import type { OverviewDistributionFilterDto } from "../types/overviewDistribution.types";

/**
 * Performance Distribution (FinalRate buckets) for the Employee
 * Evaluation Overview.
 *
 * Resolves with the **full `ApiResult<OverviewDistributionBucketDto[]>`
 * envelope** (same as `useOverviewCoverage` / `useOverviewSummary`) —
 * read `query.data?.data` for the bucket array. The API function
 * throws on `success: false`, so failures surface as `query.isError`
 * with an `Error(message)`. An empty array is a successful "No data"
 * response (P5), never an error.
 */
export function useOverviewDistribution(
  filter: OverviewDistributionFilterDto,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: employeeEvaluationReportKeys.overviewDistribution(filter),
    queryFn: () => getOverviewDistribution(filter),
    enabled: options?.enabled,
    retry: false,
  });
}
