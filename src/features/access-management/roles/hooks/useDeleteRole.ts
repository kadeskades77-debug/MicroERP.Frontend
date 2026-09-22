import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deleteRole } from "../api/roleApi";
import { roleKeys } from "../query-keys";

export function useDeleteRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteRole,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: roleKeys.lists(),
      });
    },
  });
}
