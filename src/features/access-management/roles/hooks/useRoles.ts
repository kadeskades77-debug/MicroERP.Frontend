import { useQuery } from "@tanstack/react-query";

import { getRoles } from "../api/roleApi";
import { roleKeys } from "../query-keys";

export function useRoles() {
  return useQuery({
    queryKey: roleKeys.lists(),
    queryFn: () => getRoles(),
  });
}
