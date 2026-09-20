import { useQuery } from "@tanstack/react-query";
import { getSpecialLeaveSummary } from "../api/leaveApi";
import { leaveKeys } from "../query-keys";
import type { SpecialLeaveReportFilterDto } from "../types/specialLeave.types";

export function useSpecialLeaveSummary(filter: SpecialLeaveReportFilterDto) {
  return useQuery({
    queryKey: leaveKeys.specialLeaveSummary(filter),
    queryFn: () => getSpecialLeaveSummary(filter),
  });
}
