import { useQuery } from "@tanstack/react-query";

import { getPayrollTrend } from "../api/payrollApi";
import { payrollKeys } from "../query-keys";
import type { PayrollTrendFilterDto } from "../types/payroll.types";

export function usePayrollTrend(
  filter: PayrollTrendFilterDto,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: payrollKeys.trend(filter),
    queryFn: () => getPayrollTrend(filter),
    enabled: options?.enabled ?? true,
  });
}
