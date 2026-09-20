import { useQuery } from "@tanstack/react-query";

import { getEmployeeEvaluationById } from "../api/employeeEvaluationApi";
import { employeeEvaluationKeys } from "../query-keys";

export function useEmployeeEvaluation(id: number) {
  return useQuery({
    queryKey: employeeEvaluationKeys.detail(id),
    queryFn: () => getEmployeeEvaluationById(id),
    enabled: id > 0,
  });
}
