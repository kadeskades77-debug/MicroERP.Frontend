import { useQuery } from "@tanstack/react-query";

import { validatePayrollPeriod } from "../api/payrollApi";
import { payrollKeys } from "../query-keys";

export function usePayrollValidation(periodId: number | null) {
  return useQuery({
    queryKey: payrollKeys.validation(periodId ?? 0),
    queryFn: () => validatePayrollPeriod(periodId!),
    enabled: periodId !== null && periodId > 0,
  });
}
