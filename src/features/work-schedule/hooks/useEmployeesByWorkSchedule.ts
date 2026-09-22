import { useQuery } from "@tanstack/react-query";

import { getEmployeesByWorkSchedule } from "../api/workScheduleApi";
import { workScheduleKeys } from "../query-keys";

export function useEmployeesByWorkSchedule(scheduleId: number) {
  return useQuery({
    queryKey: workScheduleKeys.employees(scheduleId),
    queryFn: () => getEmployeesByWorkSchedule(scheduleId),
    enabled: scheduleId > 0,
  });
}
