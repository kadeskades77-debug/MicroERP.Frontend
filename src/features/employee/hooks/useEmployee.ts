import { useQuery } from "@tanstack/react-query";

import { permissions, useHasPermission } from "../../../app/authorization";
import { getEmployeeById } from "../api/employeeApi";
import { employeeKeys } from "../query-keys";

export function useEmployee(id: number) {
  const canView = useHasPermission(permissions.employee.view);

  return useQuery({
    queryKey: employeeKeys.detail(id),
    queryFn: () => getEmployeeById(id),
    enabled: id > 0 && canView,
  });
}
