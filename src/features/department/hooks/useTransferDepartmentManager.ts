import { useMutation, useQueryClient } from "@tanstack/react-query";

import { transferDepartmentManager } from "../api/departmentApi";
import { departmentKeys } from "../query-keys";
import { employeeKeys } from "../../employee/query-keys";

export function useTransferDepartmentManager() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      managerEmployeeId,
      data,
    }: {
      managerEmployeeId: number;
      data: Parameters<typeof transferDepartmentManager>[1];
    }) => transferDepartmentManager(managerEmployeeId, data),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: departmentKeys.all,
      });
      void queryClient.invalidateQueries({
        queryKey: employeeKeys.detail(variables.managerEmployeeId),
      });
      void queryClient.invalidateQueries({
        queryKey: employeeKeys.lists(),
      });
    },
  });
}
