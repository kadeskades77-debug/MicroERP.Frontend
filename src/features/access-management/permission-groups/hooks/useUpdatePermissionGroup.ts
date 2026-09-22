import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updatePermissionGroup } from "../api/permissionGroupApi";
import { permissionGroupKeys } from "../query-keys";

export function useUpdatePermissionGroup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      groupId,
      data,
    }: {
      groupId: number;
      data: { name: string; key: string; description: string };
    }) => updatePermissionGroup(groupId, data),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: permissionGroupKeys.lists(),
      });
      void queryClient.invalidateQueries({
        queryKey: permissionGroupKeys.detail(variables.groupId),
      });
    },
  });
}
