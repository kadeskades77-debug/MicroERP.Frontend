import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createEmployeeEvaluation } from "../api/employeeEvaluationApi";
import { employeeEvaluationKeys } from "../query-keys";
import type { CreateEmployeeEvaluationDto } from "../types/employeeEvaluation.types";

export function useCreateEmployeeEvaluation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: CreateEmployeeEvaluationDto) => createEmployeeEvaluation(dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: employeeEvaluationKeys.lists(),
      });
    },
  });
}
