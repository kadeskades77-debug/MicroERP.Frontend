import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createEvaluationTemplate } from "../api/evaluationTemplateApi";
import { evaluationTemplateKeys } from "../query-keys";
import type { CreateEvaluationTemplateDto } from "../types/evaluationTemplate.types";

export function useCreateEvaluationTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: CreateEvaluationTemplateDto) =>
      createEvaluationTemplate(dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: evaluationTemplateKeys.lists(),
      });
    },
  });
}
