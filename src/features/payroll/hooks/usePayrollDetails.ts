import { useQuery } from "@tanstack/react-query";

import { getPayrollDetails } from "../api/payrollApi";
import { payrollKeys } from "../query-keys";

export function usePayrollDetails(payrollId: number) {
  return useQuery({
    queryKey: payrollKeys.detail(payrollId),
    queryFn: () => getPayrollDetails(payrollId),
    enabled: payrollId > 0,
  });
}
