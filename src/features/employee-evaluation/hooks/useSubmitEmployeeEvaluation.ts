import { useMutation, useQueryClient } from "@tanstack/react-query";

import { submitEmployeeEvaluation } from "../api/employeeEvaluationApi";
import { employeeEvaluationKeys } from "../query-keys";

export function useSubmitEmployeeEvaluation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => submitEmployeeEvaluation(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: employeeEvaluationKeys.all,
      });
    },
  });
}
