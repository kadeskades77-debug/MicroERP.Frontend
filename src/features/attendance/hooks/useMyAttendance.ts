import { useQuery } from "@tanstack/react-query";

import { getMyAttendance } from "../api/myAttendanceApi";
import { attendanceKeys } from "../query-keys";
import type { MyAttendanceFilterDto } from "../types/myAttendance.types";

export function useMyAttendance(
  filter: MyAttendanceFilterDto,
  enabled = true,
) {
  return useQuery({
    queryKey: attendanceKeys.my.list(filter),
    queryFn: () => getMyAttendance(filter),
    enabled: enabled && Boolean(filter.dateFrom && filter.dateTo),
  });
}
