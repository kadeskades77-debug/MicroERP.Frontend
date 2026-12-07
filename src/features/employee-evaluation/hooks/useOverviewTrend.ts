import { useQuery } from "@tanstack/react-query";

import { getOverviewTrend } from "../api/trendApi";
import { overviewTrendKeys } from "../trendQueryKeys";
import type { OverviewTrendFilterDto } from "../types/overviewTrend.types";

// =========================================================
// Trend query hook (Trend-owned). Follows the exact
// useOverviewCoverage convention: Trend-owned key, caller
// supplied `enabled`, retry disabled so business failures
// (HTTP 200 + success:false → thrown) surface immediately.
// =========================================================

export function useOverviewTrend(
  filter: OverviewTrendFilterDto,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: overviewTrendKeys.trend(filter),
    queryFn: () => getOverviewTrend(filter),
    enabled: options?.enabled,
    retry: false,
  });
}
