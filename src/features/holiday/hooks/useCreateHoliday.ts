import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createHoliday } from "../api/holidayApi";
import { holidayKeys } from "../query-keys";
import type { CreateHolidayDto } from "../types/holiday.types";

export function useCreateHoliday() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: CreateHolidayDto) => createHoliday(dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: holidayKeys.lists(),
      });
    },
  });
}
