import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateLeave } from "../api/leaveApi";
import { leaveKeys } from "../query-keys";
import type { UpdateLeaveDto } from "../types/leave.types";

export function useUpdateLeave() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateLeaveDto }) =>
      updateLeave(id, data),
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
