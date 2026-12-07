import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deleteEmployeeBankAccount } from "../api/employeeBankAccountApi";
import { employeeBankAccountKeys } from "../query-keys";

export function useDeleteEmployeeBankAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      employeeId,
      id,
    }: {
      employeeId: number;
      id: number;
    }) => deleteEmployeeBankAccount(employeeId, id),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: employeeBankAccountKeys.all(variables.employeeId),
      });
    },
  });
}
