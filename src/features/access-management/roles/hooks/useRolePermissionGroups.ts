import { useQuery } from "@tanstack/react-query";

import { getRolePermissionGroups } from "../api/roleApi";
import { roleKeys } from "../query-keys";

export function useRolePermissionGroups(roleId: string) {
  return useQuery({
    queryKey: roleKeys.permissionGroups(roleId),
    queryFn: () => getRolePermissionGroups(roleId),
    enabled: !!roleId,
  });
}
