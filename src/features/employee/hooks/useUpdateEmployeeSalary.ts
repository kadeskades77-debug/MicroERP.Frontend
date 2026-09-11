import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateEmployeeSalary } from "../api/employeeApi";
import { employeeKeys } from "../query-keys";

export function useUpdateEmployeeSalary() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Parameters<typeof updateEmployeeSalary>[1] }) =>
      updateEmployeeSalary(id, data),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: employeeKeys.detail(variables.id),
      });
      void queryClient.invalidateQueries({
        queryKey: employeeKeys.lists(),
      });
    },
  });
}
