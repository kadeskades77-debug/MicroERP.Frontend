import { useQuery } from "@tanstack/react-query";

import { permissions, useHasPermission } from "../../../app/authorization";
import { getEmployeeDocuments } from "../api/employeeDocumentApi";
import { employeeDocumentKeys } from "../query-keys";

export function useEmployeeDocuments(employeeId: number) {
  const canView = useHasPermission(permissions.employeeDocuments.view);

  return useQuery({
    queryKey: employeeDocumentKeys.lists(employeeId),
    queryFn: () => getEmployeeDocuments(employeeId),
    enabled: employeeId > 0 && canView,
  });
}
