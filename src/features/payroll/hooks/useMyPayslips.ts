import { useQuery } from "@tanstack/react-query";

import { getMyPayslip, getMyPayslips } from "../api/myPayslipsApi";
import { payrollKeys } from "../query-keys";

export function useMyPayslips(enabled = true) {
  return useQuery({
    queryKey: payrollKeys.my.payslips(),
    queryFn: getMyPayslips,
    enabled,
  });
}

export function useMyPayslip(payrollId: number, enabled = true) {
  return useQuery({
    queryKey: payrollKeys.my.payslip(payrollId),
    queryFn: () => getMyPayslip(payrollId),
    enabled: enabled && payrollId > 0,
  });
}
