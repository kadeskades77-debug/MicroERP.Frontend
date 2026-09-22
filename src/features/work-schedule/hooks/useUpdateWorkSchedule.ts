import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateWorkSchedule } from "../api/workScheduleApi";
import { workScheduleKeys } from "../query-keys";
import type { UpdateWorkScheduleDto } from "../types/workSchedule.types";

export function useUpdateWorkSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, dto }: { id: number; dto: UpdateWorkScheduleDto }) =>
      updateWorkSchedule(id, dto),
    onSuccess: (_result, variables) => {
      void queryClient.invalidateQueries({
        queryKey: workScheduleKeys.detail(variables.id),
      });
      void queryClient.invalidateQueries({
        queryKey: workScheduleKeys.lists(),
      });
    },
  });
}
