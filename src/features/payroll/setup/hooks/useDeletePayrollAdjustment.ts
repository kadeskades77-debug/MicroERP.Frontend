import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deletePayrollAdjustment } from "../api/payrollAdjustmentApi";
import { payrollAdjustmentKeys } from "../query-keys";
import { payrollKeys } from "../../query-keys";

export function useDeletePayrollAdjustment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deletePayrollAdjustment,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: payrollAdjustmentKeys.lists(),
      });
      void queryClient.invalidateQueries({
        queryKey: payrollKeys.auditHistoryRoot(),
      });
    },
  });
}
