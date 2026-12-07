import { useQuery } from "@tanstack/react-query";

import { getPayrollDetails } from "../api/payrollApi";
import { payrollKeys } from "../query-keys";

export function usePayrollDetails(payrollId: number, enabled = true) {
  return useQuery({
    queryKey: payrollKeys.detail(payrollId),
    queryFn: () => getPayrollDetails(payrollId),
    enabled: enabled && payrollId > 0,
  });
}
