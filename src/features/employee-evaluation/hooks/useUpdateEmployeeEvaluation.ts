import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateEmployeeEvaluation } from "../api/employeeEvaluationApi";
import { employeeEvaluationKeys } from "../query-keys";
import type { UpdateEmployeeEvaluationDto } from "../types/employeeEvaluation.types";

export function useUpdateEmployeeEvaluation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: UpdateEmployeeEvaluationDto;
    }) => updateEmployeeEvaluation(id, data),
    onSuccess: (_result, variables) => {
      void queryClient.invalidateQueries({
        queryKey: employeeEvaluationKeys.detail(variables.id),
      });
      void queryClient.invalidateQueries({
        queryKey: employeeEvaluationKeys.lists(),
      });
    },
  });
}
