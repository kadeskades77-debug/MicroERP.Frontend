import { useQuery } from "@tanstack/react-query";

import { getPayrollPolicies } from "../api/payrollPolicyApi";
import { payrollPolicyKeys } from "../query-keys";

export function usePayrollPolicies() {
  return useQuery({
    queryKey: payrollPolicyKeys.lists(),
    queryFn: () => getPayrollPolicies(),
  });
}
