import { useMutation, useQueryClient } from "@tanstack/react-query";

import { rejectPayrollPeriod } from "../api/payrollApi";
import { payrollKeys } from "../query-keys";

export function useRejectPayrollPeriod() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (periodId: number) => rejectPayrollPeriod(periodId),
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
