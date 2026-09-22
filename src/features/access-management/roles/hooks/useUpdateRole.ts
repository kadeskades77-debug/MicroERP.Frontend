import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateRole } from "../api/roleApi";
import { roleKeys } from "../query-keys";

export function useUpdateRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ roleId, data }: { roleId: string; data: { name: string; description: string } }) =>
      updateRole(roleId, data),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: roleKeys.lists(),
      });
      void queryClient.invalidateQueries({
        queryKey: roleKeys.detail(variables.roleId),
      });
    },
  });
}
