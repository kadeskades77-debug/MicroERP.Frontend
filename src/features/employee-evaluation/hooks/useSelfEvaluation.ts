import { useQuery } from "@tanstack/react-query";

import { getSelfEvaluation } from "../api/employeeEvaluationApi";
import { employeeEvaluationKeys } from "../query-keys";

export function useSelfEvaluation(periodId: number) {
  return useQuery({
    queryKey: employeeEvaluationKeys.self.byPeriod(periodId),
    queryFn: () => getSelfEvaluation(periodId),
    enabled: periodId > 0,
  });
}
