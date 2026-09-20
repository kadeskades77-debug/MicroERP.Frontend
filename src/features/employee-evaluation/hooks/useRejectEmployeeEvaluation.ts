import { useMutation, useQueryClient } from "@tanstack/react-query";

import { rejectEmployeeEvaluation } from "../api/employeeEvaluationApi";
import { employeeEvaluationKeys } from "../query-keys";
import type { RejectEmployeeEvaluationDto } from "../types/employeeEvaluation.types";

export function useRejectEmployeeEvaluation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: RejectEmployeeEvaluationDto;
    }) => rejectEmployeeEvaluation(id, data),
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
