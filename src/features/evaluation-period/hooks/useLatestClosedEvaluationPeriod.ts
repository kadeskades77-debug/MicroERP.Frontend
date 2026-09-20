import { useQuery } from "@tanstack/react-query";

import { getLatestClosedEvaluationPeriod } from "../api/evaluationPeriodApi";
import { evaluationPeriodKeys } from "../query-keys";

export function useLatestClosedEvaluationPeriod() {
  return useQuery({
    queryKey: evaluationPeriodKeys.latestClosed(),
    queryFn: getLatestClosedEvaluationPeriod,
  });
}
