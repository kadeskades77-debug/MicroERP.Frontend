import { useQuery } from "@tanstack/react-query";
import { getLoanInstallments } from "../api/employeeLoanApi";
import { employeeLoanKeys } from "../query-keys";

export function useLoanInstallments(loanId: number) {
  return useQuery({
    queryKey: employeeLoanKeys.installments(loanId),
    queryFn: () => getLoanInstallments(loanId),
    enabled: loanId > 0,
  });
}
