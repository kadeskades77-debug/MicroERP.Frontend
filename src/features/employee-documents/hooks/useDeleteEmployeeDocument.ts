import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deleteEmployeeDocument } from "../api/employeeDocumentApi";
import { employeeDocumentKeys } from "../query-keys";

export function useDeleteEmployeeDocument() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      employeeId,
      id,
    }: {
      employeeId: number;
      id: number;
    }) => deleteEmployeeDocument(employeeId, id),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: employeeDocumentKeys.lists(variables.employeeId),
      });
      void queryClient.invalidateQueries({
        queryKey: employeeDocumentKeys.detail(
          variables.employeeId,
          variables.id,
        ),
      });
    },
  });
}
