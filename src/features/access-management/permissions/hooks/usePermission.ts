import { useQuery } from "@tanstack/react-query";

import { getPermissionById } from "../api/permissionApi";
import { permissionKeys } from "../query-keys";

export function usePermission(permissionId: number) {
  return useQuery({
    queryKey: permissionKeys.detail(permissionId),
    queryFn: () => getPermissionById(permissionId),
    enabled: !!permissionId,
  });
}
