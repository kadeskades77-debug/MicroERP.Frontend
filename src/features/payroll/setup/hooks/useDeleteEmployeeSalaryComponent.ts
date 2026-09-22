import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteEmployeeSalaryComponent } from "../api/employeeSalaryComponentApi";
import { employeeSalaryComponentKeys } from "../query-keys";

export function useDeleteEmployeeSalaryComponent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteEmployeeSalaryComponent,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: employeeSalaryComponentKeys.all,
      });
    },
  });
}
