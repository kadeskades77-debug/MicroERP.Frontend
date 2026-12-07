import { useQuery } from "@tanstack/react-query";

import { getPeriodComparison } from "../api/periodComparisonApi";
import { periodComparisonKeys } from "../periodComparisonQueryKeys";
import type { PeriodComparisonFilterDto } from "../types/overviewPeriodComparison.types";

/**
 * Period Comparison for the Employee Evaluation Overview (current
 * vs previous closed period, per-template results).
 *
 * Resolves with the **full `ApiResult<PeriodComparisonDto>`
 * envelope** (same as `useOverviewSummary`) — read
 * `query.data?.data` for the DTO. The API function throws on
 * `success: false`, so failures surface as `query.isError` with
 * an `Error(message)` (closed-scope guard, validation, etc.).
 */
export function useOverviewPeriodComparison(
  filter: PeriodComparisonFilterDto,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: periodComparisonKeys.periodComparison(filter),
    queryFn: () => getPeriodComparison(filter),
    enabled: options?.enabled,
    retry: false,
  });
}
