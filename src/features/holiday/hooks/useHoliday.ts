import { useQuery } from "@tanstack/react-query";

import { getHolidayById } from "../api/holidayApi";
import { holidayKeys } from "../query-keys";

export function useHoliday(id: number) {
  return useQuery({
    queryKey: holidayKeys.detail(id),
    queryFn: () => getHolidayById(id),
    enabled: id > 0,
  });
}
