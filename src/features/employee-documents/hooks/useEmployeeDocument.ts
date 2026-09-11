import { useQuery } from "@tanstack/react-query";

import { getEmployeeDocumentById } from "../api/employeeDocumentApi";
import { employeeDocumentKeys } from "../query-keys";

export function useEmployeeDocument(employeeId: number, id: number) {
  return useQuery({
    queryKey: employeeDocumentKeys.detail(employeeId, id),
    queryFn: () => getEmployeeDocumentById(employeeId, id),
    enabled: employeeId > 0 && id > 0,
  });
}
