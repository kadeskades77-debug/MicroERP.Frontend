import { useMutation, useQueryClient } from "@tanstack/react-query";

import { setEmployeeProfilePhoto } from "../api/employeeApi";
import { employeeKeys } from "../query-keys";

export function useUploadEmployeeProfilePhoto() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      file,
    }: {
      id: number;
      file: File;
    }) => setEmployeeProfilePhoto(id, file),
    onSuccess: (result, variables) => {
      if (!result.success) return;
      void queryClient.invalidateQueries({
        queryKey: employeeKeys.profilePhoto(variables.id),
      });
    },
  });
}
