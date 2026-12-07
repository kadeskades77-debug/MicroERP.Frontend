import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deleteOvertimePolicy } from "../api/overtimePolicyApi";
import { overtimePolicyKeys } from "../query-keys";

export function useDeleteOvertimePolicy() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteOvertimePolicy(id),
    onSuccess: (_result, variables) => {
      void queryClient.invalidateQueries({
        queryKey: overtimePolicyKeys.lists(),
      });
      void queryClient.invalidateQueries({
        queryKey: overtimePolicyKeys.detail(variables),
      });
    },
  });
}
