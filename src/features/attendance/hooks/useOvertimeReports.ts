import { useQuery } from "@tanstack/react-query";

import { getOvertimeReport } from "../api/attendanceApi";
import { attendanceKeys } from "../query-keys";
import type { OvertimeReportFilterDto } from "../types/attendance.types";
import { OVERTIME_STALE_TIME } from "./useOvertimes";

export function useOvertimeReport(
  filter: OvertimeReportFilterDto,
  enabled: boolean = true,
) {
  return useQuery({
    queryKey: attendanceKeys.overtimeReports.list(filter),
    queryFn: () => getOvertimeReport(filter),
    enabled,
    staleTime: OVERTIME_STALE_TIME,
  });
}
