import { useQuery } from "@tanstack/react-query";

import { getEmployeeMonthlyReport } from "../api/employeeEvaluationReportsApi";
import { employeeEvaluationReportKeys } from "../report-query-keys";
import type { EmployeeEvaluationMonthlyReportFilterDto } from "../types/employeeEvaluationReports.types";

export function useEmployeeMonthlyReport(
  filter: EmployeeEvaluationMonthlyReportFilterDto,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: employeeEvaluationReportKeys.monthly(filter),
    queryFn: () => getEmployeeMonthlyReport(filter),
    enabled: options?.enabled,
    retry: false,
  });
}
