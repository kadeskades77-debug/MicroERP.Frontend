import { useRecruitmentDashboard } from "../../recruitment/hooks/useReports";
import type { DashboardRecruitmentSection } from "../types/dashboard.types";
import { toDashboardQueryState } from "../utils/toDashboardQueryState";

export function useDashboardRecruitment(
  enabled: boolean,
): DashboardRecruitmentSection {
  const dashboard = useRecruitmentDashboard({ enabled });

  const dashboardData = dashboard.data?.data ?? null;

  return {
    dashboard: toDashboardQueryState(
      dashboard,
      dashboardData,
      !dashboard.isLoading && !dashboard.isError && dashboardData === null,
    ),
  };
}
