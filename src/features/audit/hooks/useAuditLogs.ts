import { useQuery } from "@tanstack/react-query";

import { getAuditLogs } from "../api/auditApi";
import { auditKeys } from "../query-keys";
import type { AuditLogFilterDto } from "../types/audit.types";

export function useAuditLogs(
  filter: AuditLogFilterDto,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: auditKeys.logs(filter),
    queryFn: () => getAuditLogs(filter),
    enabled: options?.enabled ?? true,
  });
}
