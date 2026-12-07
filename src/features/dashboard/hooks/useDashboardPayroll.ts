import { usePayrollPeriods } from "../../payroll/hooks/usePayrollPeriods";
import { usePayrollStatistics } from "../../payroll/hooks/usePayrollStatistics";
import { usePayrollTrend } from "../../payroll/hooks/usePayrollTrend";
import type { PayrollPeriodDto } from "../../payroll/types/payroll.types";
import { pickDefaultPeriodSelection } from "../../payroll/utils/periodSelection";
import type { DashboardPayrollSection } from "../types/dashboard.types";
import { toDashboardQueryState } from "../utils/toDashboardQueryState";

export function useDashboardPayroll(enabled: boolean): DashboardPayrollSection {
  const periods = usePayrollPeriods({ enabled });
  const periodList = periods.data?.data ?? [];

  // D1: shared rule — latest CLOSED period (Year/Month desc), falling back
  // to the latest period of any status when no closed period exists.
  const selection = pickDefaultPeriodSelection(periodList);
  const selectedPeriod: PayrollPeriodDto | null =
    selection && selection.kind === "single"
      ? (periodList.find((period) => period.id === selection.periodId) ?? null)
      : null;

  // Statistics stay keyed by period id; the hook already disables the
  // query while payrollPeriodId is 0 (empty/absent period list).
  const statistics = usePayrollStatistics(
    { payrollPeriodId: selectedPeriod?.id ?? 0 },
    { enabled },
  );

  // Trend scope follows the selected period's year, falling back to the
  // current calendar year when no periods exist (D2), so the section can
  // still render its empty state instead of being hidden. No status filter (D1).
  const trend = usePayrollTrend(
    { year: selectedPeriod?.year ?? new Date().getFullYear() },
    { enabled: enabled && !periods.isLoading },
  );

  const statisticsData = statistics.data?.data ?? null;
  const trendData = trend.data?.data ?? [];

  return {
    periods: toDashboardQueryState(
      periods,
      periodList,
      !periods.isLoading && !periods.isError && periodList.length === 0,
    ),
    selectedPeriod,
    statistics: toDashboardQueryState(
      statistics,
      statisticsData,
      !statistics.isLoading && !statistics.isError && statisticsData === null,
    ),
    trend: toDashboardQueryState(
      trend,
      trendData,
      !trend.isLoading && !trend.isError && trendData.length === 0,
    ),
  };
}
