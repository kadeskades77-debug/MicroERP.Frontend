import { useQuery } from "@tanstack/react-query";

import { getAvailablePermissions } from "../api/permissionGroupApi";
import { permissionGroupKeys } from "../query-keys";

export function useAvailablePermissions(groupId: number) {
  return useQuery({
    queryKey: permissionGroupKeys.availablePermissions(groupId),
    queryFn: () => getAvailablePermissions(groupId),
    enabled: !!groupId,
  });
}
