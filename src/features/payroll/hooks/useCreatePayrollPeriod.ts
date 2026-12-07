import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createPayrollPeriod } from "../api/payrollApi";
import { payrollKeys } from "../query-keys";
import type { CreatePayrollPeriodDto } from "../types/payroll.types";

export function useCreatePayrollPeriod() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: CreatePayrollPeriodDto) => createPayrollPeriod(dto),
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
