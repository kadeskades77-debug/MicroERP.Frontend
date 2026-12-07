import { useMutation, useQueryClient } from "@tanstack/react-query";

import { cancelSpecialLeave } from "../api/leaveApi";
import { leaveKeys } from "../query-keys";

export function useCancelSpecialLeave() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => cancelSpecialLeave(id),
    onSuccess: (_result, variables) => {
      void queryClient.invalidateQueries({
        queryKey: leaveKeys.specialLeave(variables),
      });
      void queryClient.invalidateQueries({
        queryKey: leaveKeys.specialLeaves(),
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
