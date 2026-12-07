import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deleteEmployee } from "../api/employeeApi";
import { employeeKeys } from "../query-keys";

export function useDeleteEmployee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteEmployee,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: employeeKeys.lists(),
      });
      void queryClient.invalidateQueries({
        queryKey: employeeKeys.deleted(),
      });
      void queryClient.invalidateQueries({
        queryKey: employeeKeys.lookup(),
      });
      void queryClient.invalidateQueries({
        queryKey: employeeKeys.summary(),
      });
    },
  });
}
