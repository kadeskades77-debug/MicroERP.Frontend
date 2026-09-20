import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createSelfEvaluation } from "../api/employeeEvaluationApi";
import { employeeEvaluationKeys } from "../query-keys";
import type { CreateEmployeeEvaluationDto } from "../types/employeeEvaluation.types";

export function useCreateSelfEvaluation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: CreateEmployeeEvaluationDto) => createSelfEvaluation(dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: employeeEvaluationKeys.self.all(),
      });
      void queryClient.invalidateQueries({
        queryKey: employeeEvaluationKeys.lists(),
      });
    },
  });
}
