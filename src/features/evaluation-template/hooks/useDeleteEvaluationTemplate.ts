import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deleteEvaluationTemplate } from "../api/evaluationTemplateApi";
import { evaluationTemplateKeys } from "../query-keys";

export function useDeleteEvaluationTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteEvaluationTemplate(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: evaluationTemplateKeys.lists(),
      });
    },
  });
}
