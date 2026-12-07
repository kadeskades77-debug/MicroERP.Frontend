import { useQuery } from "@tanstack/react-query";

import { getLeaveReports } from "../api/leaveApi";
import { leaveKeys } from "../query-keys";
import type { LeaveReportFilterDto } from "../types/leave.types";

export function useLeaveReports(filter: LeaveReportFilterDto) {
  return useQuery({
    queryKey: leaveKeys.reports(filter),
    queryFn: () => getLeaveReports(filter),
  });
}
