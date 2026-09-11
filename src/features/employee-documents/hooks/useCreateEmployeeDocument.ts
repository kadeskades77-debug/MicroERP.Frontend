import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createEmployeeDocument } from "../api/employeeDocumentApi";
import { employeeDocumentKeys } from "../query-keys";

export function useCreateEmployeeDocument() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      employeeId,
      data,
    }: {
      employeeId: number;
      data: Parameters<typeof createEmployeeDocument>[1];
    }) => createEmployeeDocument(employeeId, data),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: employeeDocumentKeys.lists(variables.employeeId),
      });
    },
  });
}
