import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createPayrollPolicy } from "../api/payrollPolicyApi";
import { payrollPolicyKeys } from "../query-keys";
import type { CreatePayrollPolicyDto } from "../types/payrollPolicy.types";

export function useCreatePayrollPolicy() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: CreatePayrollPolicyDto) => createPayrollPolicy(dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: payrollPolicyKeys.lists(),
      });
      void queryClient.invalidateQueries({
        queryKey: payrollPolicyKeys.details(),
      });
    },
  });
}
