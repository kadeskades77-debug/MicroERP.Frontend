import { useQuery } from "@tanstack/react-query";

import { getEvaluationPeriods } from "../api/evaluationPeriodApi";
import { evaluationPeriodKeys } from "../query-keys";

export function useEvaluationPeriods(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: evaluationPeriodKeys.list(),
    queryFn: getEvaluationPeriods,
    enabled: options?.enabled,
  });
}
