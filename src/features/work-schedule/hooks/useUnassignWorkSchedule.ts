import { useMutation, useQueryClient } from "@tanstack/react-query";

import { employeeKeys } from "../../employee/query-keys";
import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import { workScheduleKeys } from "../query-keys";

async function unassignWorkSchedule(
  employeeId: number,
): Promise<ApiResult<null>> {
  const { data } = await apiClient.delete<ApiResult<null>>(
    `/employee/${employeeId}/work-schedule`,
  );
  return data;
}

export function useUnassignWorkSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (employeeId: number) => unassignWorkSchedule(employeeId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: workScheduleKeys.all,
      });
      void queryClient.invalidateQueries({
        queryKey: employeeKeys.all,
      });
    },
  });
}
