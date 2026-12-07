import { useMutation, useQueryClient } from "@tanstack/react-query";

import { closeEvaluationPeriod } from "../api/evaluationPeriodApi";
import { evaluationPeriodKeys } from "../query-keys";

export function useCloseEvaluationPeriod() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => closeEvaluationPeriod(id),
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
