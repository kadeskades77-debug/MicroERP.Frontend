import { useQuery } from "@tanstack/react-query";

import { getEmployeeHistoryReportPaged } from "../api/employeeEvaluationReportsApi";
import { employeeEvaluationReportKeys } from "../report-query-keys";
import type { EmployeeEvaluationHistoryReportFilterDto } from "../types/employeeEvaluationReports.types";

export function useEmployeeHistoryReport(
  filter: EmployeeEvaluationHistoryReportFilterDto,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: employeeEvaluationReportKeys.history(filter),
    queryFn: () => getEmployeeHistoryReportPaged(filter),
    enabled: options?.enabled ?? true,
    retry: false,
  });
}
