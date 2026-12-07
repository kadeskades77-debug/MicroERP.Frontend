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
      void queryClient.invalidateQueries({
        queryKey: ["leave", "myBalance"],
      });
      void queryClient.invalidateQueries({
        queryKey: ["leave", "employeeBalances"],
      });
      void queryClient.invalidateQueries({
        queryKey: ["leave", "employeeBalance"],
      });
      void queryClient.invalidateQueries({
        queryKey: ["leave", "balanceSummary"],
      });
      void queryClient.invalidateQueries({
        queryKey: ["leave", "balanceReports"],
      });
    },
  });
}
