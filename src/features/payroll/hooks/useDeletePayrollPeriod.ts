import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deletePayrollPeriod } from "../api/payrollApi";
import { payrollKeys } from "../query-keys";

export function useDeletePayrollPeriod() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (periodId: number) => deletePayrollPeriod(periodId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: payrollKeys.periods(),
      });
      void queryClient.invalidateQueries({
        queryKey: payrollKeys.auditHistoryRoot(),
      });
    },
  });
}
