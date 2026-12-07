import { useQuery } from "@tanstack/react-query";

import { getMyAttendanceMonthlySummary } from "../api/myAttendanceApi";
import { attendanceKeys } from "../query-keys";

export function useMyAttendanceMonthlySummary(
  year: number,
  month: number,
  enabled = true,
) {
  return useQuery({
    queryKey: attendanceKeys.my.monthlySummary(year, month),
    queryFn: () => getMyAttendanceMonthlySummary(year, month),
    enabled: enabled && year > 0 && month >= 1 && month <= 12,
  });
}
