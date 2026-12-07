import { useQuery } from "@tanstack/react-query";

import { auditHistoryKeys, getAuditHistoryLogs } from "../api/historyApi";
import type { AuditHistoryFilterDto } from "../types/auditHistory.types";

interface UseAuditHistoryOptions {
  enabled?: boolean;
}

export function useAuditHistory(
  filter: AuditHistoryFilterDto,
  options?: UseAuditHistoryOptions,
) {
  return useQuery({
    queryKey: auditHistoryKeys.list(filter),
    queryFn: () => getAuditHistoryLogs(filter),
    enabled: options?.enabled ?? true,
  });
}
