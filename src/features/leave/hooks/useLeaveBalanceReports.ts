import { useQuery } from "@tanstack/react-query";

import { getLeaveBalanceReports } from "../api/leaveApi";
import { leaveKeys } from "../query-keys";
import type { LeaveBalanceReportFilterDto } from "../types/leave.types";

export function useLeaveBalanceReports(
  filter: LeaveBalanceReportFilterDto,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: leaveKeys.balanceReports(filter),
    queryFn: () => getLeaveBalanceReports(filter),
    enabled: options?.enabled ?? true,
  });
}
