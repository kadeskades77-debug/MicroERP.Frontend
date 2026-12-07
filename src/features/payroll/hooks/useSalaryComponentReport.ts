import { useQuery } from "@tanstack/react-query";

import { getSalaryComponentReport } from "../api/payrollApi";
import { payrollKeys } from "../query-keys";
import type { SalaryComponentReportFilterDto } from "../types/payroll.types";

export function useSalaryComponentReport(filter: SalaryComponentReportFilterDto, enabled = true) {
  return useQuery({
    queryKey: payrollKeys.salaryComponentsReport(filter),
    queryFn: () => getSalaryComponentReport(filter),
    enabled: enabled && filter.payrollPeriodId > 0,
  });
}
