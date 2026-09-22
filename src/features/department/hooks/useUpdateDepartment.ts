import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateDepartment } from "../api/departmentApi";
import { departmentKeys } from "../query-keys";

export function useUpdateDepartment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: Parameters<typeof updateDepartment>[1];
    }) => updateDepartment(id, data),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: departmentKeys.detail(variables.id),
      });
      void queryClient.invalidateQueries({
        queryKey: departmentKeys.lists(),
      });
    },
  });
}
