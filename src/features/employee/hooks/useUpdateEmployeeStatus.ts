import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateEmployeeStatus } from "../api/employeeApi";
import { employeeKeys } from "../query-keys";

export function useUpdateEmployeeStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Parameters<typeof updateEmployeeStatus>[1] }) =>
      updateEmployeeStatus(id, data),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: employeeKeys.detail(variables.id),
      });
      void queryClient.invalidateQueries({
        queryKey: employeeKeys.lists(),
      });
      void queryClient.invalidateQueries({
        queryKey: employeeKeys.summary(),
      });
    },
  });
}
