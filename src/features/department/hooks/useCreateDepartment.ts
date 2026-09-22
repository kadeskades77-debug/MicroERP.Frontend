import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createDepartment } from "../api/departmentApi";
import { departmentKeys } from "../query-keys";

export function useCreateDepartment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createDepartment,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: departmentKeys.lists(),
      });
    },
  });
}
