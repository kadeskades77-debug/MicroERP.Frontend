import { useQuery } from "@tanstack/react-query";

import { getBankTransferReport } from "../api/payrollApi";
import { payrollKeys } from "../query-keys";
import type { BankTransferReportFilterDto } from "../types/payroll.types";

export function useBankTransferReport(filter: BankTransferReportFilterDto) {
  return useQuery({
    queryKey: payrollKeys.bankTransferReport(filter),
    queryFn: () => getBankTransferReport(filter),
    enabled: filter.payrollPeriodId > 0,
  });
}
