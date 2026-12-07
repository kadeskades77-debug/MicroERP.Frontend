import { useWorkforceHistory } from "../../workforce-history/hooks/useWorkforceHistory";
import type { DashboardWorkforceHistorySection } from "../types/dashboard.types";
import { toDashboardQueryState } from "../utils/toDashboardQueryState";

export function useDashboardWorkforceHistory(
  enabled: boolean,
): DashboardWorkforceHistorySection {
  const query = useWorkforceHistory({ enabled });
  const history = query.data?.data ?? [];

  return toDashboardQueryState(
    query,
    history,
    !query.isLoading && !query.isError && history.length === 0,
  );
}
