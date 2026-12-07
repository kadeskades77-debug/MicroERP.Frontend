import { useAuditLogs } from "../../audit/hooks/useAuditLogs";
import type { DashboardActivitySection } from "../types/dashboard.types";
import { toDashboardQueryState } from "../utils/toDashboardQueryState";

const ACTIVITY_FEED_SIZE = 10;

export function useDashboardActivity(
  enabled: boolean,
): DashboardActivitySection {
  const query = useAuditLogs(
    {
      pageNumber: 1,
      pageSize: ACTIVITY_FEED_SIZE,
    },
    { enabled },
  );
  const logs = query.data?.data?.items ?? [];

  return toDashboardQueryState(
    query,
    logs,
    !query.isLoading && !query.isError && logs.length === 0,
  );
}
