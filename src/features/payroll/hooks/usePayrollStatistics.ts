import { useQuery } from "@tanstack/react-query";

import { getPayrollStatistics } from "../api/payrollApi";
import { payrollKeys } from "../query-keys";
import type { PayrollStatisticsFilterDto } from "../types/payroll.types";

export function usePayrollStatistics(
  filter: PayrollStatisticsFilterDto,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: payrollKeys.statistics(filter),
    queryFn: () => getPayrollStatistics(filter),
    enabled: (options?.enabled ?? true) && filter.payrollPeriodId > 0,
  });
}
