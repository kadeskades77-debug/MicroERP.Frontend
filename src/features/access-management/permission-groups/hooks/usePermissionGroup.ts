import { useQuery } from "@tanstack/react-query";

import { getPermissionGroupById } from "../api/permissionGroupApi";
import { permissionGroupKeys } from "../query-keys";

export function usePermissionGroup(groupId: number) {
  return useQuery({
    queryKey: permissionGroupKeys.detail(groupId),
    queryFn: () => getPermissionGroupById(groupId),
    enabled: !!groupId,
  });
}
