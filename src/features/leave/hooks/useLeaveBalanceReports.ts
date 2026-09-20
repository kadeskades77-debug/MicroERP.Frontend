import { useQuery } from "@tanstack/react-query";

import { getLeaveBalanceReports } from "../api/leaveApi";
import { leaveKeys } from "../query-keys";
import type { LeaveBalanceReportFilterDto } from "../types/leave.types";

export function useLeaveBalanceReports(filter: LeaveBalanceReportFilterDto) {
  return useQuery({
    queryKey: leaveKeys.balanceReports(filter),
    queryFn: () => getLeaveBalanceReports(filter),
  });
}
