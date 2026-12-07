import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deactivateEmployeeBankAccount } from "../api/employeeBankAccountApi";
import { employeeBankAccountKeys } from "../query-keys";

export function useDeactivateEmployeeBankAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      employeeId,
      id,
    }: {
      employeeId: number;
      id: number;
    }) => deactivateEmployeeBankAccount(employeeId, id),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: employeeBankAccountKeys.all(variables.employeeId),
      });
    },
  });
}
