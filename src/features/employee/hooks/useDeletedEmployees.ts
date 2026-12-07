import { useQuery } from "@tanstack/react-query";

import {
  hasAllPermissions,
  permissions,
  useUserPermissions,
} from "../../../app/authorization";
import { getDeletedEmployees } from "../api/employeeApi";
import { employeeKeys } from "../query-keys";

export function useDeletedEmployees(options?: { enabled?: boolean }) {
  const userPermissions = useUserPermissions();

  const canViewDeleted = hasAllPermissions(userPermissions, [
    permissions.employee.view,
    permissions.employee.delete,
  ]);

  return useQuery({
    queryKey: employeeKeys.deleted(),
    queryFn: getDeletedEmployees,
    enabled: canViewDeleted && (options?.enabled ?? true),
  });
}
