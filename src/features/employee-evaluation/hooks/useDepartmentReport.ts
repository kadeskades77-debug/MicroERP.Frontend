import { useQuery } from "@tanstack/react-query";

import { getDepartmentReportPaged } from "../api/employeeEvaluationReportsApi";
import { employeeEvaluationReportKeys } from "../report-query-keys";
import type { EmployeeEvaluationDepartmentReportFilterDto } from "../types/employeeEvaluationReports.types";

export function useDepartmentReport(
  filter: EmployeeEvaluationDepartmentReportFilterDto,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: employeeEvaluationReportKeys.department(filter),
    queryFn: () => getDepartmentReportPaged(filter),
    enabled: options?.enabled,
    retry: false,
  });
}
