import { useMutation, useQueryClient } from "@tanstack/react-query";

import { submitSelfEvaluation } from "../api/employeeEvaluationApi";
import { employeeEvaluationKeys } from "../query-keys";

export function useSubmitSelfEvaluation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => submitSelfEvaluation(id),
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
