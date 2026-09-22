import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createWorkSchedule } from "../api/workScheduleApi";
import { workScheduleKeys } from "../query-keys";
import type { CreateWorkScheduleDto } from "../types/workSchedule.types";

export function useCreateWorkSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: CreateWorkScheduleDto) => createWorkSchedule(dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: workScheduleKeys.lists(),
      });
    },
  });
}
