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
