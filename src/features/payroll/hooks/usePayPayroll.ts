import { useMutation, useQueryClient } from "@tanstack/react-query";

import { payPayroll } from "../api/payrollApi";
import { payrollKeys } from "../query-keys";

export function usePayPayroll() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => payPayroll(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: payrollKeys.all,
      });
    },
  });
}
