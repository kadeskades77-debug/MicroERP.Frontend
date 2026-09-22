import type { WorkScheduleFilterDto } from "./types/workSchedule.types";

export const workScheduleKeys = {
  all: ["workSchedules"] as const,
  lists: () => [...workScheduleKeys.all, "list"] as const,
  list: (filters?: WorkScheduleFilterDto) =>
    [...workScheduleKeys.lists(), filters] as const,
  details: () => [...workScheduleKeys.all, "detail"] as const,
  detail: (id: number) => [...workScheduleKeys.details(), id] as const,
  employees: (id: number) => [...workScheduleKeys.detail(id), "employees"] as const,
} as const;
