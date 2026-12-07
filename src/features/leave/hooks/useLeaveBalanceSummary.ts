import { useQuery } from "@tanstack/react-query";

import { getLeaveBalanceSummary } from "../api/leaveApi";
import { leaveKeys } from "../query-keys";
import type { LeaveBalanceReportFilterDto } from "../types/leave.types";

export function useLeaveBalanceSummary(
  filter: LeaveBalanceReportFilterDto,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: leaveKeys.balanceSummary(filter),
    queryFn: () => getLeaveBalanceSummary(filter),
    enabled: options?.enabled ?? true,
  });
}
