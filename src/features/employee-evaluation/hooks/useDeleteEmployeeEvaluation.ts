import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deleteEmployeeEvaluation } from "../api/employeeEvaluationApi";
import { employeeEvaluationKeys } from "../query-keys";

export function useDeleteEmployeeEvaluation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteEmployeeEvaluation(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: employeeEvaluationKeys.lists(),
      });
    },
  });
}
