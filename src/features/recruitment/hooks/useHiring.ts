import { useMutation, useQueryClient } from "@tanstack/react-query";

import { hireCandidate } from "../api/hiringApi";
import { recruitmentKeys } from "../query-keys";

export function useHireCandidate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (jobApplicationId: number) => hireCandidate(jobApplicationId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: recruitmentKeys.all,
      });
    },
  });
}
