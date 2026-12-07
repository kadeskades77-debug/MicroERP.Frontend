import { useQuery } from "@tanstack/react-query";

import { getEmployeeEvaluationStatistics } from "../api/employeeEvaluationApi";
import { employeeEvaluationKeys } from "../query-keys";

export function useEmployeeEvaluationStatistics(
  year: number,
  month: number,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: employeeEvaluationKeys.statistics(year, month),
    queryFn: () => getEmployeeEvaluationStatistics(year, month),
    enabled: options?.enabled ?? true,
  });
}
