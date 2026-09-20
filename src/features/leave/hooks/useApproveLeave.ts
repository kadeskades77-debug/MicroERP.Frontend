import { useMutation, useQueryClient } from "@tanstack/react-query";

import { approveLeave } from "../api/leaveApi";
import { leaveKeys } from "../query-keys";

export function useApproveLeave() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => approveLeave(id),
    onSuccess: (_result, id) => {
      void queryClient.invalidateQueries({
        queryKey: leaveKeys.detail(id),
      });
      void queryClient.invalidateQueries({
        queryKey: leaveKeys.lists(),
      });
    },
  });
}
