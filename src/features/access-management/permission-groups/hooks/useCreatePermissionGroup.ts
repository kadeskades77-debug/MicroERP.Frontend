import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createPermissionGroup } from "../api/permissionGroupApi";
import { permissionGroupKeys } from "../query-keys";

export function useCreatePermissionGroup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createPermissionGroup,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: permissionGroupKeys.lists(),
      });
    },
  });
}
