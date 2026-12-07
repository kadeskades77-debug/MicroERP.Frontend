import { useQuery } from "@tanstack/react-query";

import { permissions, useHasPermission } from "../../../app/authorization";
import { getDepartmentLookup } from "../api/departmentApi";
import { departmentKeys } from "../query-keys";

export function useDepartmentLookup() {
  const canView = useHasPermission(permissions.department.view);

  return useQuery({
    queryKey: departmentKeys.lookup(),
    queryFn: getDepartmentLookup,
    enabled: canView,
  });
}
