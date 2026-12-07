import { useQuery } from "@tanstack/react-query";

import { getTopPerformanceEmployees } from "../api/attendanceApi";
import { attendanceKeys } from "../query-keys";

export function useTopPerformanceEmployees(
  year: number,
  month: number,
  top?: number,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: attendanceKeys.topPerformance(year, month, top),
    queryFn: () => getTopPerformanceEmployees(year, month, top),
    enabled: options?.enabled ?? true,
  });
}
