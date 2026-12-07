import { useQuery } from "@tanstack/react-query";

import { getNotificationsUnreadCount } from "../api/notificationsApi";
import { dashboardKeys } from "../query-keys";
import type { DashboardNotificationsSection } from "../types/dashboard.types";
import { toDashboardQueryState } from "../utils/toDashboardQueryState";

export function useDashboardNotificationsUnreadCount(): DashboardNotificationsSection {
  const query = useQuery({
    queryKey: dashboardKeys.notifications.unreadCount(),
    queryFn: getNotificationsUnreadCount,
    refetchOnWindowFocus: true,
  });
  const count = query.data?.data ?? null;

  return toDashboardQueryState(
    query,
    count,
    !query.isLoading && !query.isError && count === null,
  );
}
