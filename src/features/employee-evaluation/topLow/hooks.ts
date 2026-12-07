import { useQuery } from "@tanstack/react-query";

import { getTopLowRanking } from "./topLowApi";
import { topLowKeys } from "./topLowQueryKeys";
import type { TopLowRankingParams } from "./types";

/**
 * Fetches one ranking list (Top or Low). `params === null` disables the
 * query (no applied period). Period/department/count/type changes alter the
 * query key, so react-query refetches automatically.
 */
export function useTopLowRanking(
  params: TopLowRankingParams | null,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: topLowKeys.ranking(params),
    queryFn: () => getTopLowRanking(params as TopLowRankingParams),
    enabled: params !== null && (options?.enabled ?? true),
  });
}
