import { useQuery } from "@tanstack/react-query";

import { getPayrollStatistics } from "../api/payrollApi";
import { payrollKeys } from "../query-keys";
import type { PayrollStatisticsFilterDto } from "../types/payroll.types";

export function usePayrollStatistics(filter: PayrollStatisticsFilterDto) {
  return useQuery({
    queryKey: payrollKeys.statistics(filter),
    queryFn: () => getPayrollStatistics(filter),
    enabled: filter.payrollPeriodId > 0,
  });
}
