import { useQuery } from "@tanstack/react-query";

import { getPayrollReconciliation } from "../api/payrollApi";
import { payrollKeys } from "../query-keys";
import type { PayrollReconciliationFilterDto } from "../types/payroll.types";

export function usePayrollReconciliation(filter: PayrollReconciliationFilterDto, enabled = true) {
  return useQuery({
    queryKey: payrollKeys.reconciliation(filter),
    queryFn: () => getPayrollReconciliation(filter),
    enabled: enabled && filter.payrollPeriodId > 0,
  });
}
