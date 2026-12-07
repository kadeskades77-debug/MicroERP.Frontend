import { useMutation, useQueryClient } from "@tanstack/react-query";

import { approvePayrollPeriod } from "../api/payrollApi";
import { payrollKeys } from "../query-keys";

export function useApprovePayrollPeriod() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (periodId: number) => approvePayrollPeriod(periodId),
    onSuccess: (_result, periodId) => {
      void queryClient.invalidateQueries({
        queryKey: payrollKeys.periods(),
      });
      void queryClient.invalidateQueries({
        queryKey: payrollKeys.byPeriod(periodId),
      });
      void queryClient.invalidateQueries({
        queryKey: payrollKeys.auditHistoryRoot(),
      });
    },
  });
}
