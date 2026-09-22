import { useQuery } from "@tanstack/react-query";

import { getHolidays } from "../api/holidayApi";
import { holidayKeys } from "../query-keys";
import type { HolidayFilterDto } from "../types/holiday.types";

export function useHolidays(
  filter: HolidayFilterDto,
  pageNumber: number,
  pageSize: number,
) {
  return useQuery({
    queryKey: holidayKeys.list(filter, pageNumber, pageSize),
    queryFn: () => getHolidays(filter, pageNumber, pageSize),
  });
}
