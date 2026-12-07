import { useMutation, useQueryClient } from "@tanstack/react-query";

import { approveEmployeeEvaluation } from "../api/employeeEvaluationApi";
import { employeeEvaluationKeys } from "../query-keys";

export function useApproveEmployeeEvaluation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => approveEmployeeEvaluation(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: employeeEvaluationKeys.all,
      });
    },
  });
}
