import { useQuery } from "@tanstack/react-query";

import { getUserEffectivePermissions } from "../api/userApi";
import { userKeys } from "../query-keys";

export function useUserEffectivePermissions(userId: string) {
  return useQuery({
    queryKey: userKeys.effectivePermissions(userId),
    queryFn: () => getUserEffectivePermissions(userId),
    enabled: !!userId,
  });
}
