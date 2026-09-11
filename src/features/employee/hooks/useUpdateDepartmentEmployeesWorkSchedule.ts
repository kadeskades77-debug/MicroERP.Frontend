import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateDepartmentEmployeesWorkSchedule } from "../api/employeeApi";
import { employeeKeys } from "../query-keys";

export function useUpdateDepartmentEmployeesWorkSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      departmentId,
      workScheduleId,
    }: {
      departmentId: number;
      workScheduleId: number;
    }) => updateDepartmentEmployeesWorkSchedule(departmentId, workScheduleId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: employeeKeys.lists(),
      });
    },
  });
}
