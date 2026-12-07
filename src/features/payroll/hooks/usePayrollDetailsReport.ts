import { useQuery } from "@tanstack/react-query";

import { getPayrollDetailsReport } from "../api/payrollApi";
import { payrollKeys } from "../query-keys";
import type { PayrollDetailsReportFilterDto } from "../types/payroll.types";

export function usePayrollDetailsReport(filter: PayrollDetailsReportFilterDto, enabled = true) {
  return useQuery({
    queryKey: payrollKeys.detailsReport(filter),
    queryFn: () => getPayrollDetailsReport(filter),
    enabled: enabled && filter.payrollId > 0,
  });
}
