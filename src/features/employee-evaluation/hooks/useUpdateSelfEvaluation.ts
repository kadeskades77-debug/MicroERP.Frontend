import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateSelfEvaluation } from "../api/employeeEvaluationApi";
import { employeeEvaluationKeys } from "../query-keys";
import type { UpdateEmployeeEvaluationDto } from "../types/employeeEvaluation.types";

export function useUpdateSelfEvaluation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: UpdateEmployeeEvaluationDto;
    }) => updateSelfEvaluation(id, data),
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
