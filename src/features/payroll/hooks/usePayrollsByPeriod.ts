import { useQuery } from "@tanstack/react-query";

import { getPayrollsByPeriod } from "../api/payrollApi";
import { payrollKeys } from "../query-keys";

export function usePayrollsByPeriod(periodId: number) {
  return useQuery({
    queryKey: payrollKeys.byPeriod(periodId),
    queryFn: () => getPayrollsByPeriod(periodId),
    enabled: periodId > 0,
  });
}
