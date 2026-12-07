import { useMutation, useQueryClient } from "@tanstack/react-query";

import { workScheduleKeys } from "../../work-schedule/query-keys";
import { updateEmployeeWorkSchedule } from "../api/employeeApi";
import { employeeKeys } from "../query-keys";

export function useUpdateEmployeeWorkSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      workScheduleId,
    }: {
      id: number;
      workScheduleId: number;
    }) => updateEmployeeWorkSchedule(id, workScheduleId),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: employeeKeys.detail(variables.id),
      });
      void queryClient.invalidateQueries({
        queryKey: employeeKeys.lists(),
      });
      void queryClient.invalidateQueries({
        queryKey: workScheduleKeys.all,
      });
    },
  });
}
