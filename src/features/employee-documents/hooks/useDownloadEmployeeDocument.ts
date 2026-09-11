import { useMutation } from "@tanstack/react-query";

import { downloadEmployeeDocument } from "../api/employeeDocumentApi";

export function useDownloadEmployeeDocument() {
  return useMutation({
    mutationFn: ({
      employeeId,
      id,
    }: {
      employeeId: number;
      id: number;
    }) => downloadEmployeeDocument(employeeId, id),
  });
}
