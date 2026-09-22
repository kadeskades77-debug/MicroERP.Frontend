import { useQuery } from "@tanstack/react-query";

import { getPermissions } from "../api/permissionApi";
import { permissionKeys } from "../query-keys";

export function usePermissions(search?: string) {
  return useQuery({
    queryKey: permissionKeys.list(search),
    queryFn: () => getPermissions(search),
  });
}
