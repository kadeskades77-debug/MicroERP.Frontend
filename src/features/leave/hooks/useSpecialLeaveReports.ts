import { useQuery } from "@tanstack/react-query";
import { getSpecialLeaveReports } from "../api/leaveApi";
import { leaveKeys } from "../query-keys";
import type { SpecialLeaveReportFilterDto } from "../types/specialLeave.types";

export function useSpecialLeaveReports(filter: SpecialLeaveReportFilterDto) {
  return useQuery({
    queryKey: leaveKeys.specialLeaveReports(filter),
    queryFn: () => getSpecialLeaveReports(filter),
  });
}
