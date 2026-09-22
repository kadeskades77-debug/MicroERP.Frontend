import { useQuery } from "@tanstack/react-query";

import { getRoleById } from "../api/roleApi";
import { roleKeys } from "../query-keys";

export function useRole(roleId: string) {
  return useQuery({
    queryKey: roleKeys.detail(roleId),
    queryFn: () => getRoleById(roleId),
    enabled: !!roleId,
  });
}
