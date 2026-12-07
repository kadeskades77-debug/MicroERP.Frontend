import { useQuery } from "@tanstack/react-query";

import { getPayrollSummary } from "../api/payrollApi";
import { payrollKeys } from "../query-keys";
import type { PayrollSummaryFilterDto } from "../types/payroll.types";

export function usePayrollSummary(filter: PayrollSummaryFilterDto, enabled = true) {
  return useQuery({
    queryKey: payrollKeys.summary(filter),
    queryFn: () => getPayrollSummary(filter),
    enabled: enabled && filter.payrollPeriodId > 0,
  });
}
