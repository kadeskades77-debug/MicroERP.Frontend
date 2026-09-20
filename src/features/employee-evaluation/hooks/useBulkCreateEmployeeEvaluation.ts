import { useMutation, useQueryClient } from "@tanstack/react-query";

import { bulkCreateEmployeeEvaluation } from "../api/employeeEvaluationApi";
import { employeeEvaluationKeys } from "../query-keys";
import type { BulkCreateEmployeeEvaluationDto } from "../types/employeeEvaluation.types";

export function useBulkCreateEmployeeEvaluation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: BulkCreateEmployeeEvaluationDto) =>
      bulkCreateEmployeeEvaluation(dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: employeeEvaluationKeys.lists(),
      });
    },
  });
}
