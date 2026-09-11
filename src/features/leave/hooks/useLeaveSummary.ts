import { useQuery } from "@tanstack/react-query";

import { getLeaveSummary } from "../api/leaveApi";
import { leaveKeys } from "../query-keys";
import type { LeaveReportFilterDto } from "../types/leave.types";

export function useLeaveSummary(filter: LeaveReportFilterDto) {
  return useQuery({
    queryKey: leaveKeys.summary(filter),
    queryFn: () => getLeaveSummary(filter),
  });
}
