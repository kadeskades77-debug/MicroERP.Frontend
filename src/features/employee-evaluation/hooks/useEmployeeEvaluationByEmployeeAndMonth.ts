import { useQuery } from "@tanstack/react-query";

import { getEmployeeEvaluationByEmployeeAndMonth } from "../api/employeeEvaluationApi";
import { employeeEvaluationKeys } from "../query-keys";

export function useEmployeeEvaluationByEmployeeAndMonth(
  employeeId: number,
  year: number,
  month: number,
) {
  return useQuery({
    queryKey: employeeEvaluationKeys.byEmployeeAndMonth(employeeId, year, month),
    queryFn: () => getEmployeeEvaluationByEmployeeAndMonth(employeeId, year, month),
    enabled: employeeId > 0 && year > 0 && month > 0,
  });
}
