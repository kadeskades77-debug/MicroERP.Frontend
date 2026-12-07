import { useQuery } from "@tanstack/react-query";

import { getAttendanceTrend } from "../api/attendanceApi";
import { attendanceKeys } from "../query-keys";

export function useAttendanceTrend(
  from?: string,
  to?: string,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: attendanceKeys.trend(from, to),
    queryFn: () => getAttendanceTrend(from, to),
    enabled: options?.enabled ?? true,
  });
}
