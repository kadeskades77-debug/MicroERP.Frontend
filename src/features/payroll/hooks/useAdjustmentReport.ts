import { useQuery } from "@tanstack/react-query";

import { getAdjustmentReport } from "../api/payrollApi";
import { payrollKeys } from "../query-keys";
import type { AdjustmentReportFilterDto } from "../types/payroll.types";

export function useAdjustmentReport(filter: AdjustmentReportFilterDto) {
  return useQuery({
    queryKey: payrollKeys.adjustmentsReport(filter),
    queryFn: () => getAdjustmentReport(filter),
    enabled: filter.payrollPeriodId > 0,
  });
}
