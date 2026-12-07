import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createEmployeeBankAccount } from "../api/employeeBankAccountApi";
import { employeeBankAccountKeys } from "../query-keys";
import type { CreateEmployeeBankAccountDto } from "../types/employeeBankAccount.types";

export function useCreateEmployeeBankAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      employeeId,
      data,
    }: {
      employeeId: number;
      data: CreateEmployeeBankAccountDto;
    }) => createEmployeeBankAccount(employeeId, data),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: employeeBankAccountKeys.all(variables.employeeId),
      });
    },
  });
}
