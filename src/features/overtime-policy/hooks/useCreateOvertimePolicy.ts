import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createOvertimePolicy } from "../api/overtimePolicyApi";
import { overtimePolicyKeys } from "../query-keys";
import type { CreateOvertimePolicyDto } from "../types/overtimePolicy.types";

export function useCreateOvertimePolicy() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: CreateOvertimePolicyDto) => createOvertimePolicy(dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: overtimePolicyKeys.lists(),
      });
    },
  });
}
