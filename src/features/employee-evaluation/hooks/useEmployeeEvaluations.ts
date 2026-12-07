import { useQuery } from "@tanstack/react-query";

import { getEmployeeEvaluationPaged } from "../api/employeeEvaluationApi";
import { employeeEvaluationKeys } from "../query-keys";
import type { EmployeeEvaluationFilterDto } from "../types/employeeEvaluation.types";

export function useEmployeeEvaluations(
  filter: EmployeeEvaluationFilterDto,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: employeeEvaluationKeys.list(filter),
    queryFn: () => getEmployeeEvaluationPaged(filter),
    enabled: options?.enabled,
  });
}
