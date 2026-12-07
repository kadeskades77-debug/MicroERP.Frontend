import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updatePayrollPeriod } from "../api/payrollApi";
import { payrollKeys } from "../query-keys";
import type { UpdatePayrollPeriodDto } from "../types/payroll.types";

export function useUpdatePayrollPeriod() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      periodId,
      data,
    }: {
      periodId: number;
      data: UpdatePayrollPeriodDto;
    }) => updatePayrollPeriod(periodId, data),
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
