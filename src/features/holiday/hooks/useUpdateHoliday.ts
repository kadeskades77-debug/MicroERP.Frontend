import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateHoliday } from "../api/holidayApi";
import { holidayKeys } from "../query-keys";
import type { UpdateHolidayDto } from "../types/holiday.types";

export function useUpdateHoliday() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, dto }: { id: number; dto: UpdateHolidayDto }) =>
      updateHoliday(id, dto),
    onSuccess: (_result, variables) => {
      void queryClient.invalidateQueries({
        queryKey: holidayKeys.detail(variables.id),
      });
      void queryClient.invalidateQueries({
        queryKey: holidayKeys.lists(),
      });
    },
  });
}
