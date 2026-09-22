import { useQuery } from "@tanstack/react-query";

import { getWorkScheduleById } from "../api/workScheduleApi";
import { workScheduleKeys } from "../query-keys";

export function useWorkSchedule(id: number) {
  return useQuery({
    queryKey: workScheduleKeys.detail(id),
    queryFn: () => getWorkScheduleById(id),
    enabled: id > 0,
  });
}
