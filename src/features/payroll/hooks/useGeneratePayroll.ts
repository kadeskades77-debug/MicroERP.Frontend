import { useMutation, useQueryClient } from "@tanstack/react-query";

import { generatePayroll } from "../api/payrollApi";
import { payrollKeys } from "../query-keys";

export function useGeneratePayroll() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (periodId: number) => generatePayroll(periodId),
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
