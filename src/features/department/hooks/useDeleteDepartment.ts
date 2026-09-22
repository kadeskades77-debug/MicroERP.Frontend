import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deleteDepartment } from "../api/departmentApi";
import { departmentKeys } from "../query-keys";

export function useDeleteDepartment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteDepartment,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: departmentKeys.lists(),
      });
      void queryClient.invalidateQueries({
        queryKey: departmentKeys.deleted(),
      });
    },
  });
}
