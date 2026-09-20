import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deactivateEvaluationTemplate } from "../api/evaluationTemplateApi";
import { evaluationTemplateKeys } from "../query-keys";

export function useDeactivateEvaluationTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deactivateEvaluationTemplate(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: evaluationTemplateKeys.lists(),
      });
    },
  });
}
