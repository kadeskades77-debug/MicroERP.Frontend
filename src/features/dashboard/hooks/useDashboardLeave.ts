import { useLeaveBalanceSummary } from "../../leave/hooks/useLeaveBalanceSummary";
import { useLeaveSummary } from "../../leave/hooks/useLeaveSummary";
import type { DashboardLeaveSection } from "../types/dashboard.types";
import { toDashboardQueryState } from "../utils/toDashboardQueryState";

function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function useDashboardLeave(enabled: boolean): DashboardLeaveSection {
  const now = new Date();
  const year = now.getFullYear();
  const monthStart = new Date(year, now.getMonth(), 1);
  const monthEnd = new Date(year, now.getMonth() + 1, 0);

  const summary = useLeaveSummary(
    { year, fromDate: toIsoDate(monthStart), toDate: toIsoDate(monthEnd) },
    { enabled },
  );
  const balanceSummary = useLeaveBalanceSummary({ year }, { enabled });

  const summaryData = summary.data ?? null;
  const balanceData = balanceSummary.data ?? null;

  return {
    summary: toDashboardQueryState(
      summary,
      summaryData,
      !summary.isLoading && !summary.isError && summaryData === null,
    ),
    balanceSummary: toDashboardQueryState(
      balanceSummary,
      balanceData,
      !balanceSummary.isLoading &&
        !balanceSummary.isError &&
        balanceData === null,
    ),
  };
}
