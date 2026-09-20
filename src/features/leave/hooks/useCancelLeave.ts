import { useMutation, useQueryClient } from "@tanstack/react-query";

import { cancelLeave } from "../api/leaveApi";
import { leaveKeys } from "../query-keys";

export function useCancelLeave() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      employeeId,
      id,
    }: {
      employeeId: number;
      id: number;
    }) => cancelLeave(employeeId, id),
    onSuccess: (_result, variables) => {
      void queryClient.invalidateQueries({
        queryKey: leaveKeys.detail(variables.id),
      });
      void queryClient.invalidateQueries({
        queryKey: leaveKeys.lists(),
      });
    },
  });
}
