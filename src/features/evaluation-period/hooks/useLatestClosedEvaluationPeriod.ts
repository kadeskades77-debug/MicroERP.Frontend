import { useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";

import { getLatestClosedEvaluationPeriod } from "../api/evaluationPeriodApi";
import { evaluationPeriodKeys } from "../query-keys";

export function useLatestClosedEvaluationPeriod(options?: {
  enabled?: boolean;
}) {
  return useQuery({
    queryKey: evaluationPeriodKeys.latestClosed(),
    queryFn: () => getLatestClosedEvaluationPeriod(),
    enabled: options?.enabled ?? true,
    retry: (failureCount, error) => {
      if (
        isAxiosError(error) &&
        (error.response?.status === 401 ||
          error.response?.status === 403 ||
          error.response?.status === 404)
      ) {
        return false;
      }
      return failureCount < 1;
    },
  });
}
