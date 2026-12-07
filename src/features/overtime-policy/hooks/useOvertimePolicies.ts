import { useQuery } from "@tanstack/react-query";

import { getOvertimePolicies } from "../api/overtimePolicyApi";
import { overtimePolicyKeys } from "../query-keys";

export function useOvertimePolicies(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: overtimePolicyKeys.list(),
    queryFn: () => getOvertimePolicies(),
    enabled: options?.enabled ?? true,
  });
}
