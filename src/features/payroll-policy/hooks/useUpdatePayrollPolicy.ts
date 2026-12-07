import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updatePayrollPolicy } from "../api/payrollPolicyApi";
import { payrollPolicyKeys } from "../query-keys";
import type { UpdatePayrollPolicyDto } from "../types/payrollPolicy.types";

export function useUpdatePayrollPolicy() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, dto }: { id: number; dto: UpdatePayrollPolicyDto }) =>
      updatePayrollPolicy(id, dto),
    onSuccess: (_result, variables) => {
      void queryClient.invalidateQueries({
        queryKey: payrollPolicyKeys.detail(variables.id),
      });
      void queryClient.invalidateQueries({
        queryKey: payrollPolicyKeys.lists(),
      });
      void queryClient.invalidateQueries({
        queryKey: payrollPolicyKeys.details(),
      });
    },
  });
}
