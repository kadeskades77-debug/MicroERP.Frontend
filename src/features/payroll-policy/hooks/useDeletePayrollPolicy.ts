import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deletePayrollPolicy } from "../api/payrollPolicyApi";
import { payrollPolicyKeys } from "../query-keys";

export function useDeletePayrollPolicy() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deletePayrollPolicy(id),
    onSuccess: (_result, variables) => {
      void queryClient.invalidateQueries({
        queryKey: payrollPolicyKeys.lists(),
      });
      void queryClient.invalidateQueries({
        queryKey: payrollPolicyKeys.detail(variables),
      });
      void queryClient.invalidateQueries({
        queryKey: payrollPolicyKeys.details(),
      });
    },
  });
}
