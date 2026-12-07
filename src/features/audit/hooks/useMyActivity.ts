import { useQuery } from "@tanstack/react-query";

import { getMyActivity } from "../api/myActivityApi";
import { auditKeys } from "../query-keys";

export function useMyActivity(
  pageNumber: number,
  pageSize: number,
  enabled = true,
) {
  return useQuery({
    queryKey: auditKeys.myActivity(pageNumber, pageSize),
    queryFn: () => getMyActivity(pageNumber, pageSize),
    enabled,
  });
}
