import { useQuery } from "@tanstack/react-query";

import { getBankTransferReport } from "../api/payrollApi";
import { payrollKeys } from "../query-keys";
import type { BankTransferReportFilterDto } from "../types/payroll.types";

export function useBankTransferReport(filter: BankTransferReportFilterDto, enabled = true) {
  return useQuery({
    queryKey: payrollKeys.bankTransferReport(filter),
    queryFn: () => getBankTransferReport(filter),
    enabled: enabled && filter.payrollPeriodId > 0,
  });
}
