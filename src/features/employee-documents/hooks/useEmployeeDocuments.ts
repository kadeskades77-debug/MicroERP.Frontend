import { useQuery } from "@tanstack/react-query";

import { getEmployeeDocuments } from "../api/employeeDocumentApi";
import { employeeDocumentKeys } from "../query-keys";

export function useEmployeeDocuments(employeeId: number) {
  return useQuery({
    queryKey: employeeDocumentKeys.lists(employeeId),
    queryFn: () => getEmployeeDocuments(employeeId),
    enabled: employeeId > 0,
  });
}
