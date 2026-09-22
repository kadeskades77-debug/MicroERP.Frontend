import { useQuery } from "@tanstack/react-query";

import { getUserRoles, getAvailableRoles } from "../api/userApi";
import { userKeys } from "../query-keys";

export function useUserRoles(userId: string) {
  return useQuery({
    queryKey: userKeys.roles(userId),
    queryFn: () => getUserRoles(userId),
    enabled: !!userId,
  });
}

export function useAvailableRoles() {
  return useQuery({
    queryKey: userKeys.availableRoles(),
    queryFn: getAvailableRoles,
  });
}
