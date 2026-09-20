import { useMutation, useQueryClient } from "@tanstack/react-query";

import { activateEvaluationTemplate } from "../api/evaluationTemplateApi";
import { evaluationTemplateKeys } from "../query-keys";

export function useActivateEvaluationTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => activateEvaluationTemplate(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: evaluationTemplateKeys.lists(),
      });
    },
  });
}
