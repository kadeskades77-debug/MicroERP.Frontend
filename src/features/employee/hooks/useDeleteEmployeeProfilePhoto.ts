import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deleteEmployeeProfilePhoto } from "../api/employeeApi";
import { employeeKeys } from "../query-keys";

export function useDeleteEmployeeProfilePhoto() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteEmployeeProfilePhoto(id),
    onSuccess: (result, id) => {
      if (!result.success) return;
      void queryClient.invalidateQueries({
        queryKey: employeeKeys.profilePhoto(id),
      });
    },
  });
}
