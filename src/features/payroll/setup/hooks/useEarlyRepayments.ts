import { useQuery } from "@tanstack/react-query";
import { getEarlyRepayments } from "../api/employeeLoanApi";
import { employeeLoanKeys } from "../query-keys";

export function useEarlyRepayments(loanId: number) {
  return useQuery({
    queryKey: employeeLoanKeys.earlyRepayments(loanId),
    queryFn: () => getEarlyRepayments(loanId),
    enabled: loanId > 0,
  });
}
