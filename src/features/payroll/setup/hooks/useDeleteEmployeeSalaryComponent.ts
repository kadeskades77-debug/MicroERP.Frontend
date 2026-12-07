import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteEmployeeSalaryComponent } from "../api/employeeSalaryComponentApi";
import { employeeSalaryComponentKeys } from "../query-keys";
import { payrollKeys } from "../../query-keys";

export function useDeleteEmployeeSalaryComponent(employeeId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteEmployeeSalaryComponent,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: employeeSalaryComponentKeys.byEmployee(employeeId),
      });
      void queryClient.invalidateQueries({
        queryKey: payrollKeys.auditHistoryRoot(),
      });
    },
  });
}
