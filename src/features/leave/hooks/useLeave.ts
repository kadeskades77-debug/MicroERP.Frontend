import { useQuery } from "@tanstack/react-query";

import { getLeaveById } from "../api/leaveApi";
import { leaveKeys } from "../query-keys";

export function useLeave(id: number) {
  return useQuery({
    queryKey: leaveKeys.detail(id),
    queryFn: () => getLeaveById(id),
    enabled: id > 0,
  });
}
