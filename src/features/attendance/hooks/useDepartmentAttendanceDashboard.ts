import { useQuery } from "@tanstack/react-query";

import { getDepartmentAttendanceDashboard } from "../api/attendanceApi";
import { attendanceKeys } from "../query-keys";

export function useDepartmentAttendanceDashboard(
  date?: string,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: attendanceKeys.departmentDashboard(date),
    queryFn: () => getDepartmentAttendanceDashboard(date),
    enabled: options?.enabled ?? true,
  });
}
