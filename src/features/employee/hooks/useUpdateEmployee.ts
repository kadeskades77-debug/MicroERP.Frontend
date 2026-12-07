import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateEmployee } from "../api/employeeApi";
import { employeeKeys } from "../query-keys";

export function useUpdateEmployee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Parameters<typeof updateEmployee>[1] }) =>
      updateEmployee(id, data),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: employeeKeys.detail(variables.id),
      });
      void queryClient.invalidateQueries({
        queryKey: employeeKeys.lists(),
      });
      void queryClient.invalidateQueries({
        queryKey: employeeKeys.lookup(),
      });
    },
  });
}
