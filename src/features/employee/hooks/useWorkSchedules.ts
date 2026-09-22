import { useQuery } from "@tanstack/react-query";

import { getWorkSchedules } from "../../work-schedule/api/workScheduleApi";

export function useWorkSchedules() {
  return useQuery({
    queryKey: ["workSchedules"],
    queryFn: getWorkSchedules,
  });
}
