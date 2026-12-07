import { useQuery } from "@tanstack/react-query";

import { getMyPerformance } from "../api/myPerformanceApi";
import { attendanceKeys } from "../query-keys";

export function useMyPerformance(
  year: number,
  month: number,
  enabled = true,
) {
  return useQuery({
    queryKey: attendanceKeys.my.performance(year, month),
    queryFn: () => getMyPerformance(year, month),
    enabled,
  });
}
