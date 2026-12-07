import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteSalaryComponent } from "../api/salaryComponentApi";
import { salaryComponentKeys } from "../query-keys";
import { payrollKeys } from "../../query-keys";

export function useDeleteSalaryComponent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteSalaryComponent,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: salaryComponentKeys.lists(),
      });
      void queryClient.invalidateQueries({
        queryKey: payrollKeys.auditHistoryRoot(),
      });
    },
  });
}
