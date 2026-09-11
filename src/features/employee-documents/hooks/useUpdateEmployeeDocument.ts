import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateEmployeeDocument } from "../api/employeeDocumentApi";
import { employeeDocumentKeys } from "../query-keys";

export function useUpdateEmployeeDocument() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      employeeId,
      id,
      data,
    }: {
      employeeId: number;
      id: number;
      data: Parameters<typeof updateEmployeeDocument>[2];
    }) => updateEmployeeDocument(employeeId, id, data),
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
