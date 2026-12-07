import { useMutation, useQueryClient } from "@tanstack/react-query";

import { rejectPayroll } from "../api/payrollApi";
import { payrollKeys } from "../query-keys";

export function useRejectPayroll() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => rejectPayroll(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: payrollKeys.all,
      });
      void queryClient.invalidateQueries({
        queryKey: payrollKeys.auditHistoryRoot(),
      });
    },
  });
}
