import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createSpecialLeave } from "../api/leaveApi";
import { leaveKeys } from "../query-keys";
import type { CreateSpecialLeaveDto } from "../types/specialLeave.types";

export function useCreateSpecialLeave() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      employeeId,
      dto,
    }: {
      employeeId: number;
      dto: CreateSpecialLeaveDto;
    }) => createSpecialLeave(employeeId, dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: leaveKeys.specialLeaves(),
      });
    },
  });
}
