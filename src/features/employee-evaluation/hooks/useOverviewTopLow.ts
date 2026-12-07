import { useQuery } from "@tanstack/react-query";

import { employeeEvaluationReportKeys } from "../report-query-keys";
import type { OverviewTopLowQueryFilter } from "../types/overviewTopLow.types";
import { getTopLowRanking } from "../topLow/topLowApi";

/**
 * Overview Top/Low ranking (reuses the existing
 * `/employee-evaluations/top-low/ranking` endpoint — D1, no second
 * ranking implementation).
 *
 * Resolves with the **full `ApiResult<TopLowRankingItem[]>` envelope**
 * — read `query.data?.data` for the rows. `getTopLowRanking` returns
 * the raw envelope, so this hook performs the Overview's local unwrap:
 * `success: false` (count out of bounds, scope not closed, …) becomes
 * `query.isError` with the backend message. An empty array is a
 * successful "No data" response, never an error.
 */
export function useOverviewTopLow(
  params: OverviewTopLowQueryFilter,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: employeeEvaluationReportKeys.overviewTopLow(params),
    queryFn: async () => {
      const result = await getTopLowRanking(params);
      if (result.success === false) {
        throw new Error(result.message || "");
      }
      return result;
    },
    enabled: options?.enabled,
    retry: false,
  });
}
