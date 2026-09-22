import { useMutation, useQueryClient } from "@tanstack/react-query";

import { restoreDepartment } from "../api/departmentApi";
import { departmentKeys } from "../query-keys";

export function useRestoreDepartment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: restoreDepartment,
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: departmentKeys.detail(variables),
      });
      void queryClient.invalidateQueries({
        queryKey: departmentKeys.lists(),
      });
      void queryClient.invalidateQueries({
        queryKey: departmentKeys.deleted(),
      });
    },
  });
}
