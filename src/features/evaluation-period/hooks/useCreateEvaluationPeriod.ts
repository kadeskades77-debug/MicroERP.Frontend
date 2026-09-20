import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createEvaluationPeriod } from "../api/evaluationPeriodApi";
import { evaluationPeriodKeys } from "../query-keys";
import type { CreateEvaluationPeriodDto } from "../types/evaluationPeriod.types";

export function useCreateEvaluationPeriod() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: CreateEvaluationPeriodDto) => createEvaluationPeriod(dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: evaluationPeriodKeys.lists(),
      });
      void queryClient.invalidateQueries({
        queryKey: evaluationPeriodKeys.latestClosed(),
      });
    },
  });
}
