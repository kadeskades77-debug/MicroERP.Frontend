import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createLeave } from "../api/leaveApi";
import { leaveKeys } from "../query-keys";
import type { CreateLeaveDto } from "../types/leave.types";

export function useCreateLeave() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: CreateLeaveDto) => createLeave(dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: leaveKeys.lists(),
      });
    },
  });
}
