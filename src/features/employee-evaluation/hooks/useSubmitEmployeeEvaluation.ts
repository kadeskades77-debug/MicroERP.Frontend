import { useMutation, useQueryClient } from "@tanstack/react-query";

import { submitEmployeeEvaluation } from "../api/employeeEvaluationApi";
import { employeeEvaluationKeys } from "../query-keys";

export function useSubmitEmployeeEvaluation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => submitEmployeeEvaluation(id),
    onSuccess: (_result, id) => {
      void queryClient.invalidateQueries({
        queryKey: employeeEvaluationKeys.detail(id),
      });
      void queryClient.invalidateQueries({
        queryKey: employeeEvaluationKeys.lists(),
      });
    },
  });
}
