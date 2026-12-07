import { useAttendanceDashboard } from "../../attendance/hooks/useAttendanceDashboard";
import { useAttendanceTrend } from "../../attendance/hooks/useAttendanceTrend";
import { useDepartmentAttendanceDashboard } from "../../attendance/hooks/useDepartmentAttendanceDashboard";
import { useLowPerformanceEmployees } from "../../attendance/hooks/useLowPerformanceEmployees";
import { useTopPerformanceEmployees } from "../../attendance/hooks/useTopPerformanceEmployees";
import type { DashboardAttendanceSection } from "../types/dashboard.types";
import { toDashboardQueryState } from "../utils/toDashboardQueryState";

function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function useDashboardAttendance(
  enabled: boolean,
): DashboardAttendanceSection {
  const now = new Date();
  const todayIso = toIsoDate(now);
  const trendFrom = toIsoDate(new Date(now.getFullYear(), now.getMonth(), 1));
  const trendTo = todayIso;

  const previousMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const previousYear = previousMonth.getFullYear();
  const previousMonthNumber = previousMonth.getMonth() + 1;

  const today = useAttendanceDashboard(todayIso, { enabled });
  const trend = useAttendanceTrend(trendFrom, trendTo, { enabled });
  const departments = useDepartmentAttendanceDashboard(todayIso, { enabled });
  const topPerformance = useTopPerformanceEmployees(
    previousYear,
    previousMonthNumber,
    undefined,
    { enabled },
  );
  const lowPerformance = useLowPerformanceEmployees(
    previousYear,
    previousMonthNumber,
    undefined,
    { enabled },
  );

  const todayData = today.data?.data ?? null;
  const trendData = trend.data?.data ?? [];
  const departmentData = departments.data?.data ?? [];
  const topData = topPerformance.data?.data ?? [];
  const lowData = lowPerformance.data?.data ?? [];

  return {
    today: toDashboardQueryState(
      today,
      todayData,
      !today.isLoading && !today.isError && todayData === null,
    ),
    trend: toDashboardQueryState(
      trend,
      trendData,
      !trend.isLoading && !trend.isError && trendData.length === 0,
    ),
    departments: toDashboardQueryState(
      departments,
      departmentData,
      !departments.isLoading &&
        !departments.isError &&
        departmentData.length === 0,
    ),
    topPerformance: toDashboardQueryState(
      topPerformance,
      topData,
      !topPerformance.isLoading &&
        !topPerformance.isError &&
        topData.length === 0,
    ),
    lowPerformance: toDashboardQueryState(
      lowPerformance,
      lowData,
      !lowPerformance.isLoading &&
        !lowPerformance.isError &&
        lowData.length === 0,
    ),
  };
}
