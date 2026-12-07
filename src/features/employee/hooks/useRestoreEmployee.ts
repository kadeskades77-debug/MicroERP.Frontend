import { useMutation, useQueryClient } from "@tanstack/react-query";

import { restoreEmployee } from "../api/employeeApi";
import { employeeKeys } from "../query-keys";

export function useRestoreEmployee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: restoreEmployee,
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: employeeKeys.detail(variables),
      });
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
