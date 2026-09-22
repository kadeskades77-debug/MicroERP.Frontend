import { useQuery } from "@tanstack/react-query";

import { getPayrollComparison } from "../api/payrollApi";
import { payrollKeys } from "../query-keys";
import type { PayrollComparisonFilterDto } from "../types/payroll.types";

export function usePayrollComparison(filter: PayrollComparisonFilterDto) {
  return useQuery({
    queryKey: payrollKeys.comparison(filter),
    queryFn: () => getPayrollComparison(filter),
    enabled: filter.basePeriodId > 0 && filter.comparisonPeriodId > 0 && filter.basePeriodId !== filter.comparisonPeriodId,
  });
}
