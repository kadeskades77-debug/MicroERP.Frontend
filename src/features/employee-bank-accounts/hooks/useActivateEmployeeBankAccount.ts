import { useMutation, useQueryClient } from "@tanstack/react-query";

import { activateEmployeeBankAccount } from "../api/employeeBankAccountApi";
import { employeeBankAccountKeys } from "../query-keys";

export function useActivateEmployeeBankAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      employeeId,
      id,
    }: {
      employeeId: number;
      id: number;
    }) => activateEmployeeBankAccount(employeeId, id),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: employeeBankAccountKeys.all(variables.employeeId),
      });
    },
  });
}
