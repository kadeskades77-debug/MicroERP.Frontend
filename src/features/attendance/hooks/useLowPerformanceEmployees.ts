import { useQuery } from "@tanstack/react-query";

import { getLowPerformanceEmployees } from "../api/attendanceApi";
import { attendanceKeys } from "../query-keys";

export function useLowPerformanceEmployees(
  year: number,
  month: number,
  top?: number,
) {
  return useQuery({
    queryKey: attendanceKeys.lowPerformance(year, month, top),
    queryFn: () => getLowPerformanceEmployees(year, month, top),
  });
}
