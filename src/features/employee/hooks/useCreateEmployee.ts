import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createEmployee } from "../api/employeeApi";
import { employeeKeys } from "../query-keys";

export function useCreateEmployee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createEmployee,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: employeeKeys.lists(),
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
