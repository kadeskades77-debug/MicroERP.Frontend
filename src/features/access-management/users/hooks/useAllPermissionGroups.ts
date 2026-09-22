import { useQuery } from "@tanstack/react-query";

import { getAllPermissionGroups } from "../api/userApi";
import { userKeys } from "../query-keys";

export function useAllPermissionGroups() {
  return useQuery({
    queryKey: userKeys.allPermissionGroups(),
    queryFn: () => getAllPermissionGroups(),
  });
}
