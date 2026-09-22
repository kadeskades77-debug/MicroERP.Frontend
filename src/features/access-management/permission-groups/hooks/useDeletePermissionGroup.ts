import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deletePermissionGroup } from "../api/permissionGroupApi";
import { permissionGroupKeys } from "../query-keys";

export function useDeletePermissionGroup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deletePermissionGroup,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: permissionGroupKeys.lists(),
      });
    },
  });
}
