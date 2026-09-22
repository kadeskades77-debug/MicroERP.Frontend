import { useQuery } from "@tanstack/react-query";

import { getWorkSchedules } from "../api/workScheduleApi";
import { workScheduleKeys } from "../query-keys";
import type { WorkScheduleFilterDto } from "../types/workSchedule.types";

export function useWorkSchedules(filters?: WorkScheduleFilterDto) {
  return useQuery({
    queryKey: workScheduleKeys.list(filters),
    queryFn: () => getWorkSchedules(filters),
  });
}
