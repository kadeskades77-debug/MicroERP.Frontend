import { useMutation, useQueryClient } from "@tanstack/react-query";

import { rejectLeave } from "../api/leaveApi";
import { leaveKeys } from "../query-keys";
import type { RejectLeaveDto } from "../types/leave.types";

export function useRejectLeave() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: RejectLeaveDto }) =>
      rejectLeave(id, data),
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
