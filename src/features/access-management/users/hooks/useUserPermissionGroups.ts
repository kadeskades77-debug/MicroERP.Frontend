import { useQuery } from "@tanstack/react-query";

import { getUserPermissionGroups } from "../api/userApi";
import { userKeys } from "../query-keys";

export function useUserPermissionGroups(
  userId: string,
  enabled = true,
) {
  return useQuery({
    queryKey: userKeys.permissionGroups(userId),
    queryFn: () => getUserPermissionGroups(userId),
    enabled: !!userId && enabled,
  });
}
