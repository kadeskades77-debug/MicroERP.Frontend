import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updatePermission } from "../api/permissionApi";
import { permissionKeys } from "../query-keys";

export function useUpdatePermission() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      permissionId,
      data,
    }: {
      permissionId: number;
      data: { name: string; description: string };
    }) => updatePermission(permissionId, data),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: permissionKeys.lists(),
      });
      void queryClient.invalidateQueries({
        queryKey: permissionKeys.detail(variables.permissionId),
      });
    },
  });
}
