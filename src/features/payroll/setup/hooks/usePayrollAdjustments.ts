import { useQuery } from "@tanstack/react-query";
import { getPayrollAdjustments } from "../api/payrollAdjustmentApi";
import { payrollAdjustmentKeys } from "../query-keys";
import type { PayrollAdjustmentFilterDto } from "../types/payrollAdjustment.types";

export function usePayrollAdjustments(filter: PayrollAdjustmentFilterDto, enabled = true) {
  return useQuery({
    queryKey: payrollAdjustmentKeys.list({
      employeeId: filter.employeeId,
      payrollPeriodId: filter.payrollPeriodId,
      year: filter.year,
      periodStatus: filter.periodStatus,
      departmentId: filter.departmentId,
      type: filter.type,
      search: filter.search,
      pageNumber: filter.pageNumber,
      pageSize: filter.pageSize,
    }),
    queryFn: () => getPayrollAdjustments(filter),
    enabled,
  });
}
