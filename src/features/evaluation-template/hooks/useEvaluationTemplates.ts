import { useQuery } from "@tanstack/react-query";

import { getEvaluationTemplates } from "../api/evaluationTemplateApi";
import { evaluationTemplateKeys } from "../query-keys";

export function useEvaluationTemplates() {
  return useQuery({
    queryKey: evaluationTemplateKeys.list(),
    queryFn: getEvaluationTemplates,
  });
}
