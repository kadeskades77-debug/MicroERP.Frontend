import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateEvaluationPeriod } from "../api/evaluationPeriodApi";
import { evaluationPeriodKeys } from "../query-keys";
import type { UpdateEvaluationPeriodDto } from "../types/evaluationPeriod.types";

export function useUpdateEvaluationPeriod() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: UpdateEvaluationPeriodDto;
    }) => updateEvaluationPeriod(id, data),
    onSuccess: (_result, variables) => {
      void queryClient.invalidateQueries({
        queryKey: evaluationPeriodKeys.detail(variables.id),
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
