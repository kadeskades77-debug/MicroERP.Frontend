import { useQuery } from "@tanstack/react-query";

import { getAttendanceDashboard } from "../api/attendanceApi";
import { attendanceKeys } from "../query-keys";

export function useAttendanceDashboard(date?: string) {
  return useQuery({
    queryKey: attendanceKeys.dashboard(date),
    queryFn: () => getAttendanceDashboard(date),
  });
}
