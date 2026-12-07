import { useQuery } from "@tanstack/react-query";

import { getPayrollsPaged } from "../api/payrollApi";
import { payrollKeys } from "../query-keys";
import type { PayrollStatus } from "../types/payroll.types";

export function usePayrollsPaged(
  status: PayrollStatus | undefined,
  pageNumber: number,
  pageSize: number,
  enabled = true,
  picks?: { periodId?: number; departmentId?: number },
) {
  const periodId = picks?.periodId;
  const departmentId = picks?.departmentId;

  return useQuery({
    queryKey: payrollKeys.paged({
      status,
      pageNumber,
      pageSize,
      periodId,
      departmentId,
    }),
    queryFn: () =>
      getPayrollsPaged({
        status,
        pageNumber,
        pageSize,
        periodId,
        departmentId,
      }),
    enabled,
  });
}
