import { useQuery } from "@tanstack/react-query";

import { getAllPermissionGroups } from "../api/roleApi";
import { roleKeys } from "../query-keys";

export function useAllPermissionGroups() {
  return useQuery({
    queryKey: roleKeys.allPermissionGroups(),
    queryFn: () => getAllPermissionGroups(),
  });
}
