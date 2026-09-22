import { useQuery } from "@tanstack/react-query";

import { getUsers } from "../api/userApi";
import { userKeys } from "../query-keys";
import type { UserListFilters } from "../types/user.types";

export function useUsers(filters?: UserListFilters) {
  return useQuery({
    queryKey: userKeys.list(filters),
    queryFn: () => getUsers(filters),
  });
}
