import type { HolidayFilterDto } from "./types/holiday.types";

export const holidayKeys = {
  all: ["holiday"] as const,
  lists: () => [...holidayKeys.all, "list"] as const,
  list: (filter: HolidayFilterDto, pageNumber: number, pageSize: number) =>
    [...holidayKeys.lists(), { filter, pageNumber, pageSize }] as const,
  details: () => [...holidayKeys.all, "detail"] as const,
  detail: (id: number) => [...holidayKeys.details(), id] as const,
} as const;
