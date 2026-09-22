import { useQuery } from "@tanstack/react-query";

import { getAuditLogById } from "../api/auditApi";
import { auditKeys } from "../query-keys";

export function useAuditLog(id: number) {
  return useQuery({
    queryKey: auditKeys.detail(id),
    queryFn: () => getAuditLogById(id),
    enabled: !!id,
  });
}
