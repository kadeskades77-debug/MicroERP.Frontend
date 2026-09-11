import { useQuery } from "@tanstack/react-query";

import { getPayrollSummary } from "../api/payrollApi";
import { payrollKeys } from "../query-keys";
import type { PayrollSummaryFilterDto } from "../types/payroll.types";

export function usePayrollSummary(filter: PayrollSummaryFilterDto) {
  return useQuery({
    queryKey: payrollKeys.summary(filter),
    queryFn: () => getPayrollSummary(filter),
    enabled: filter.payrollPeriodId > 0,
  });
}
