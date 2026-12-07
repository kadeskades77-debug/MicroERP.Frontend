import { useQuery } from "@tanstack/react-query";

import { permissions, useHasPermission } from "../../../app/authorization";
import { getEmployees } from "../api/employeeApi";
import { employeeKeys } from "../query-keys";
import type { EmployeeListFilters } from "../types/employee.types";

export function useEmployees(
  filters?: EmployeeListFilters,
  options?: { enabled?: boolean },
) {
  const canView = useHasPermission(permissions.employee.view);

  return useQuery({
    queryKey: employeeKeys.list(filters),
    queryFn: () => getEmployees(filters),
    enabled: canView && (options?.enabled ?? true),
  });
}
