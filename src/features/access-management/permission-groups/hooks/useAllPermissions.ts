import { useQuery } from "@tanstack/react-query";

import { getAllPermissions } from "../api/permissionGroupApi";
import { permissionGroupKeys } from "../query-keys";

export function useAllPermissions() {
  return useQuery({
    queryKey: permissionGroupKeys.allPermissions(),
    queryFn: () => getAllPermissions(),
  });
}
