import { useQuery } from "@tanstack/react-query";

import { getEmployeesReportPaged } from "../api/employeeEvaluationReportsApi";
import { employeeEvaluationReportKeys } from "../report-query-keys";
import type { EmployeeEvaluationReportFilterDto } from "../types/employeeEvaluationReports.types";

export function useAllEmployeesReport(
  filter: EmployeeEvaluationReportFilterDto,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: employeeEvaluationReportKeys.allEmployees(filter),
    queryFn: () => getEmployeesReportPaged(filter),
    enabled: options?.enabled,
    retry: false,
  });
}
