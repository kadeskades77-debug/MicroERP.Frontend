import { useQuery } from "@tanstack/react-query";

import { getAllPermissionGroups } from "../api/userApi";
import { userKeys } from "../query-keys";

export function useAllPermissionGroups(enabled = true) {
  return useQuery({
    queryKey: userKeys.allPermissionGroups(),
    queryFn: () => getAllPermissionGroups(),
    enabled,
  });
}
