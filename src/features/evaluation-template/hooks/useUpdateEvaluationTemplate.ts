import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateEvaluationTemplate } from "../api/evaluationTemplateApi";
import { evaluationTemplateKeys } from "../query-keys";
import type { UpdateEvaluationTemplateDto } from "../types/evaluationTemplate.types";

export function useUpdateEvaluationTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, dto }: { id: number; dto: UpdateEvaluationTemplateDto }) =>
      updateEvaluationTemplate(id, dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: evaluationTemplateKeys.lists(),
      });
    },
  });
}
