import { useQuery } from "@tanstack/react-query";

import { getUserById } from "../api/userApi";
import { userKeys } from "../query-keys";

export function useUser(userId: string, enabled = true) {
  return useQuery({
    queryKey: userKeys.detail(userId),
    queryFn: () => getUserById(userId),
    enabled: !!userId && enabled,
  });
}
