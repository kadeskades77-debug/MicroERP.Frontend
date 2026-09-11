import { useQuery } from "@tanstack/react-query";

import { getPayrollPeriods } from "../api/payrollApi";
import { payrollKeys } from "../query-keys";

export function usePayrollPeriods() {
  return useQuery({
    queryKey: payrollKeys.periods(),
    queryFn: getPayrollPeriods,
  });
}
