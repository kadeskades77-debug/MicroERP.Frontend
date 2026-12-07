import { useQuery } from "@tanstack/react-query";

import { getSpecialLeaveById } from "../api/leaveApi";
import { leaveKeys } from "../query-keys";

export function useSpecialLeave(id: number) {
  return useQuery({
    queryKey: leaveKeys.specialLeave(id),
    queryFn: () => getSpecialLeaveById(id),
    enabled: id > 0,
  });
}
