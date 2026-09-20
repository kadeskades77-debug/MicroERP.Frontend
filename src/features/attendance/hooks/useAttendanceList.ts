import { useQuery } from "@tanstack/react-query";

import type { AttendanceFilterDto } from "../types/attendance.types";
import { getAttendance } from "../api/attendanceApi";
import { attendanceKeys } from "../query-keys";

export function useAttendanceList(filters?: AttendanceFilterDto) {
  return useQuery({
    queryKey: attendanceKeys.list(filters),
    queryFn: () => getAttendance(filters),
  });
}