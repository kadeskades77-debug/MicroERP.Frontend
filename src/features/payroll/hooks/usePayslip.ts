import { useQuery } from "@tanstack/react-query";

import { getPayslip } from "../api/payrollApi";
import { payrollKeys } from "../query-keys";

export function usePayslip(payrollId: number, enabled = true) {
  return useQuery({
    queryKey: payrollKeys.payslip(payrollId),
    queryFn: () => getPayslip(payrollId),
    enabled: enabled && payrollId > 0,
  });
}
