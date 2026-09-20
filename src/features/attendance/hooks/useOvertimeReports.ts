import { useQuery } from "@tanstack/react-query";

import { getOvertimeReport } from "../api/attendanceApi";
import { attendanceKeys } from "../query-keys";
import type { OvertimeReportFilterDto } from "../types/attendance.types";

export function useOvertimeReport(filter: OvertimeReportFilterDto) {
  return useQuery({
    queryKey: attendanceKeys.overtimeReports.list(filter),
    queryFn: () => getOvertimeReport(filter),
  });
}
