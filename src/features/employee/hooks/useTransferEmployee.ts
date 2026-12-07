import { useMutation, useQueryClient } from "@tanstack/react-query";

import { transferEmployee } from "../api/employeeApi";
import { employeeKeys } from "../query-keys";

export function useTransferEmployee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Parameters<typeof transferEmployee>[1] }) =>
      transferEmployee(id, data),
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
