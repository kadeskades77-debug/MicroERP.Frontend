import { useQuery } from "@tanstack/react-query";

import { getEmployeeEvaluationRanking } from "../api/employeeEvaluationApi";
import { employeeEvaluationKeys } from "../query-keys";
import type { EvaluationRankingFilterDto } from "../types/employeeEvaluation.types";

export function useEmployeeEvaluationRanking(
  filter: EvaluationRankingFilterDto,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: employeeEvaluationKeys.ranking(filter),
    queryFn: () => getEmployeeEvaluationRanking(filter),
    enabled: options?.enabled ?? true,
  });
}
