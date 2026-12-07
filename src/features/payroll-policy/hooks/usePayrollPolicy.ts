import { useQuery } from "@tanstack/react-query";

import { getPayrollPolicyById } from "../api/payrollPolicyApi";
import { payrollPolicyKeys } from "../query-keys";

export function usePayrollPolicy(id: number) {
  return useQuery({
    queryKey: payrollPolicyKeys.detail(id),
    queryFn: () => getPayrollPolicyById(id),
    enabled: id > 0,
  });
}
