import { useQuery } from "@tanstack/react-query";

import { getEvaluationPeriods, getSelfEvaluationPeriods } from "../api/evaluationPeriodApi";
import { evaluationPeriodKeys } from "../query-keys";

export function useEvaluationPeriods(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: evaluationPeriodKeys.list(),
    queryFn: getEvaluationPeriods,
    enabled: options?.enabled,
  });
}

export function useSelfEvaluationPeriods(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: evaluationPeriodKeys.selfList(),
    queryFn: getSelfEvaluationPeriods,
    enabled: options?.enabled,
  });
}
