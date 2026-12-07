import { useQuery } from "@tanstack/react-query";

import { getEmployeePayrollHistoryReport } from "../api/payrollApi";
import { payrollKeys } from "../query-keys";
import type { EmployeePayrollHistoryReportFilterDto } from "../types/payroll.types";

export function useEmployeePayrollHistoryReport(filter: EmployeePayrollHistoryReportFilterDto, enabled = true) {
  return useQuery({
    queryKey: payrollKeys.employeeHistoryReport(filter),
    queryFn: () => getEmployeePayrollHistoryReport(filter),
    enabled: enabled && filter.employeeId > 0,
  });
}
