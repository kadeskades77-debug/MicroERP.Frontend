import { useQuery } from "@tanstack/react-query";

import { permissions, useHasPermission } from "../../../app/authorization";
import { getEmployeeLookup } from "../api/employeeApi";
import { employeeKeys } from "../query-keys";

export function useEmployeeLookup() {
  const canView = useHasPermission(permissions.employee.view);

  return useQuery({
    queryKey: employeeKeys.lookup(),
    queryFn: getEmployeeLookup,
    enabled: canView,
  });
}
