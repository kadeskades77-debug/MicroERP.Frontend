import { useMutation, useQueryClient } from "@tanstack/react-query";

import { approvePayroll } from "../api/payrollApi";
import { payrollKeys } from "../query-keys";

export function useApprovePayroll() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => approvePayroll(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: payrollKeys.all,
      });
    },
  });
}
