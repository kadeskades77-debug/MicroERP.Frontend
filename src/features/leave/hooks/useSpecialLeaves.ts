import { useQuery } from "@tanstack/react-query";

import { getSpecialLeaves } from "../api/leaveApi";
import { leaveKeys } from "../query-keys";

export function useSpecialLeaves() {
  return useQuery({
    queryKey: leaveKeys.specialLeaves(),
    queryFn: getSpecialLeaves,
  });
}
