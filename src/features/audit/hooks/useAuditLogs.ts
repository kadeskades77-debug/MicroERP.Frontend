import { useQuery } from "@tanstack/react-query";

import { getAuditLogs } from "../api/auditApi";
import { auditKeys } from "../query-keys";
import type { AuditLogFilterDto } from "../types/audit.types";

export function useAuditLogs(filter: AuditLogFilterDto) {
  return useQuery({
    queryKey: auditKeys.logs({ pageNumber: filter.pageNumber, pageSize: filter.pageSize }),
    queryFn: () => getAuditLogs(filter),
  });
}
