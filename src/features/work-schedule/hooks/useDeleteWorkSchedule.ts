import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deleteWorkSchedule } from "../api/workScheduleApi";
import { workScheduleKeys } from "../query-keys";

export function useDeleteWorkSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteWorkSchedule(id),
    onSuccess: (_result, variables) => {
      void queryClient.invalidateQueries({
        queryKey: workScheduleKeys.lists(),
      });
      void queryClient.invalidateQueries({
        queryKey: workScheduleKeys.detail(variables),
      });
    },
  });
}
