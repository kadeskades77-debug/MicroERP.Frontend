import { useQuery } from "@tanstack/react-query";

import { getPayslip } from "../api/payrollApi";
import { payrollKeys } from "../query-keys";

export function usePayslip(payrollId: number) {
  return useQuery({
    queryKey: payrollKeys.payslip(payrollId),
    queryFn: () => getPayslip(payrollId),
    enabled: payrollId > 0,
  });
}
