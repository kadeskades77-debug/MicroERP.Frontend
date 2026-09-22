import { useMutation, useQueryClient } from "@tanstack/react-query";

import { assignPositionToEmployee } from "../api/employeeApi";
import { employeeKeys } from "../query-keys";

export function useAssignPosition() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      positionId,
      employeeId,
    }: {
      positionId: number;
      employeeId: number;
    }) => assignPositionToEmployee(positionId, employeeId),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: employeeKeys.detail(variables.employeeId),
      });
      void queryClient.invalidateQueries({
        queryKey: employeeKeys.lists(),
      });
    },
  });
}
