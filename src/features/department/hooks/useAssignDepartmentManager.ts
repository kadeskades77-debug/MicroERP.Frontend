import { useMutation, useQueryClient } from "@tanstack/react-query";

import { employeeKeys } from "../../employee/query-keys";
import { assignDepartmentManager } from "../api/departmentApi";
import { departmentKeys } from "../query-keys";

export function useAssignDepartmentManager() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      departmentId,
      data,
    }: {
      departmentId: number;
      data: Parameters<typeof assignDepartmentManager>[1];
    }) => assignDepartmentManager(departmentId, data),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: departmentKeys.all,
      });
      void queryClient.invalidateQueries({
        queryKey: employeeKeys.detail(variables.data.managerEmployeeId),
      });
      void queryClient.invalidateQueries({
        queryKey: employeeKeys.lists(),
      });
    },
  });
}
