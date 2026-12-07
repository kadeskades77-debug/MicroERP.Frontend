import { useQuery } from "@tanstack/react-query";

import { getOvertimePolicyById } from "../api/overtimePolicyApi";
import { overtimePolicyKeys } from "../query-keys";

export function useOvertimePolicy(id: number) {
  return useQuery({
    queryKey: overtimePolicyKeys.detail(id),
    queryFn: () => getOvertimePolicyById(id),
    enabled: id > 0,
  });
}
