import { useQuery } from "@tanstack/react-query";

import { getPayrollPeriods } from "../api/payrollApi";
import { payrollKeys } from "../query-keys";

export function usePayrollPeriods(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: payrollKeys.periods(),
    queryFn: getPayrollPeriods,
    enabled: options?.enabled ?? true,
  });
}
