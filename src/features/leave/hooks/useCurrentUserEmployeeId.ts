import { useQuery } from "@tanstack/react-query";

import { getCurrentUserEmployee } from "../api/leaveApi";
import { leaveKeys } from "../query-keys";

export function useCurrentUserEmployeeId() {
  return useQuery({
    queryKey: leaveKeys.myEmployee(),
    queryFn: getCurrentUserEmployee,
    select: (result) => result.data?.id ?? null,
  });
}
