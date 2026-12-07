import { useQuery } from "@tanstack/react-query";

import { getAttendanceSeederStatus } from "../api/attendanceSeederStatusApi";
import { attendanceSeederKeys } from "../query-keys";

export function useAttendanceSeederStatus(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: attendanceSeederKeys.status(),
    queryFn: () => getAttendanceSeederStatus(),
    enabled: options?.enabled ?? true,
  });
}
