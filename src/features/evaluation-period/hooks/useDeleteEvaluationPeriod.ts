import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deleteEvaluationPeriod } from "../api/evaluationPeriodApi";
import { evaluationPeriodKeys } from "../query-keys";

export function useDeleteEvaluationPeriod() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteEvaluationPeriod(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: evaluationPeriodKeys.lists(),
      });
    },
  });
}
