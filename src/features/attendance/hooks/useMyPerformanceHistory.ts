import { useQuery } from "@tanstack/react-query";

import { getMyPerformanceHistory } from "../api/myPerformanceApi";
import { attendanceKeys } from "../query-keys";

export function useMyPerformanceHistory(enabled = true) {
  return useQuery({
    queryKey: attendanceKeys.my.performanceHistory(),
    queryFn: () => getMyPerformanceHistory(),
    enabled,
  });
}
