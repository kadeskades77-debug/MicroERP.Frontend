import { useMutation, useQueryClient } from "@tanstack/react-query";

import { openEvaluationPeriod } from "../api/evaluationPeriodApi";
import { evaluationPeriodKeys } from "../query-keys";

export function useOpenEvaluationPeriod() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => openEvaluationPeriod(id),
    onSuccess: (_result, id) => {
      void queryClient.invalidateQueries({
        queryKey: evaluationPeriodKeys.detail(id),
      });
      void queryClient.invalidateQueries({
        queryKey: evaluationPeriodKeys.lists(),
      });
      void queryClient.invalidateQueries({
        queryKey: evaluationPeriodKeys.latestClosed(),
      });
    },
  });
}
