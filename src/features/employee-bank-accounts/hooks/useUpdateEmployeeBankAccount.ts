import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateEmployeeBankAccount } from "../api/employeeBankAccountApi";
import { employeeBankAccountKeys } from "../query-keys";
import type { UpdateEmployeeBankAccountDto } from "../types/employeeBankAccount.types";

export function useUpdateEmployeeBankAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      employeeId,
      id,
      data,
    }: {
      employeeId: number;
      id: number;
      data: UpdateEmployeeBankAccountDto;
    }) => updateEmployeeBankAccount(employeeId, id, data),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: employeeBankAccountKeys.all(variables.employeeId),
      });
    },
  });
}
