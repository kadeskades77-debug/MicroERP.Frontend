import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deleteHoliday } from "../api/holidayApi";
import { holidayKeys } from "../query-keys";

export function useDeleteHoliday() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteHoliday(id),
    onSuccess: (_result, variables) => {
      void queryClient.invalidateQueries({
        queryKey: holidayKeys.lists(),
      });
      void queryClient.invalidateQueries({
        queryKey: holidayKeys.detail(variables),
      });
    },
  });
}
