import { useQuery } from "@tanstack/react-query";

import { getPermissionGroups } from "../api/permissionGroupApi";
import { permissionGroupKeys } from "../query-keys";

export function usePermissionGroups(search?: string) {
  return useQuery({
    queryKey: permissionGroupKeys.list(search),
    queryFn: () => getPermissionGroups(search),
  });
}
