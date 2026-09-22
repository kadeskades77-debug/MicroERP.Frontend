import { useMutation, useQueryClient } from "@tanstack/react-query";

import { closePayrollPeriod } from "../api/payrollApi";
import { payrollKeys } from "../query-keys";

export function useClosePayrollPeriod() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (periodId: number) => closePayrollPeriod(periodId),
    onSuccess: (_result, periodId) => {
      void queryClient.invalidateQueries({
        queryKey: payrollKeys.periods(),
      });
      void queryClient.invalidateQueries({
        queryKey: payrollKeys.byPeriod(periodId),
      });
    },
  });
}
