import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateOvertimePolicy } from "../api/overtimePolicyApi";
import { overtimePolicyKeys } from "../query-keys";
import type { UpdateOvertimePolicyDto } from "../types/overtimePolicy.types";

export function useUpdateOvertimePolicy() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, dto }: { id: number; dto: UpdateOvertimePolicyDto }) =>
      updateOvertimePolicy(id, dto),
    onSuccess: (_result, variables) => {
      void queryClient.invalidateQueries({
        queryKey: overtimePolicyKeys.detail(variables.id),
      });
      void queryClient.invalidateQueries({
        queryKey: overtimePolicyKeys.lists(),
      });
    },
  });
}
