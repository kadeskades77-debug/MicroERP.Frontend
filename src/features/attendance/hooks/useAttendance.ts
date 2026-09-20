import { useQuery } from "@tanstack/react-query";

import { getAttendance } from "../api/attendanceApi";
import { attendanceKeys } from "../query-keys";

export function useAttendance(id: number) {
  return useQuery({
    queryKey: attendanceKeys.detail(id),
    queryFn: () => getAttendance(id),
    enabled: id > 0,
  });
}