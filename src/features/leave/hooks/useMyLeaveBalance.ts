import { useQuery } from "@tanstack/react-query";

import { getMyLeaveBalance } from "../api/leaveApi";
import { leaveKeys } from "../query-keys";

export function useMyLeaveBalance(year: number) {
  return useQuery({
    queryKey: leaveKeys.myBalance(year),
    queryFn: () => getMyLeaveBalance(year),
    enabled: year > 0,
  });
}
