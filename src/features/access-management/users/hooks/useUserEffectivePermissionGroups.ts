import { useQuery } from "@tanstack/react-query";

import { getUserEffectivePermissionGroups } from "../api/userApi";
import { userKeys } from "../query-keys";

export function useUserEffectivePermissionGroups(
  userId: string,
  enabled = true,
) {
  return useQuery({
    queryKey: userKeys.effectivePermissionGroups(userId),
    queryFn: () => getUserEffectivePermissionGroups(userId),
    enabled: !!userId && enabled,
  });
}
