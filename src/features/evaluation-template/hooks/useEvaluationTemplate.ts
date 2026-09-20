import { useQuery } from "@tanstack/react-query";

import { getEvaluationTemplateById } from "../api/evaluationTemplateApi";
import { evaluationTemplateKeys } from "../query-keys";

export function useEvaluationTemplate(id: number) {
  return useQuery({
    queryKey: evaluationTemplateKeys.detail(id),
    queryFn: () => getEvaluationTemplateById(id),
    enabled: id > 0,
  });
}
