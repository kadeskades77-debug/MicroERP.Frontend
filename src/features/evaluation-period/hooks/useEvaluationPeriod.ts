import { useQuery } from "@tanstack/react-query";

import { getEvaluationPeriodById } from "../api/evaluationPeriodApi";
import { evaluationPeriodKeys } from "../query-keys";

export function useEvaluationPeriod(id: number) {
  return useQuery({
    queryKey: evaluationPeriodKeys.detail(id),
    queryFn: () => getEvaluationPeriodById(id),
    enabled: id > 0,
  });
}
