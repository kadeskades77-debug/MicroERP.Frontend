import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createRole } from "../api/roleApi";
import { roleKeys } from "../query-keys";

export function useCreateRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createRole,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: roleKeys.lists(),
      });
    },
  });
}
