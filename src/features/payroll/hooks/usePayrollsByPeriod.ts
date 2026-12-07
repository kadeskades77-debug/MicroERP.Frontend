import { useQuery } from "@tanstack/react-query";

import { getPayrollsByPeriod } from "../api/payrollApi";
import { payrollKeys } from "../query-keys";

export function usePayrollsByPeriod(periodId: number, enabled = true) {
  return useQuery({
    queryKey: payrollKeys.byPeriod(periodId),
    queryFn: () => getPayrollsByPeriod(periodId),
    enabled: enabled && periodId > 0,
  });
}
