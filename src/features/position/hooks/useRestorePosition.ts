import { useMutation, useQueryClient } from "@tanstack/react-query";

import { restorePosition } from "../api/positionApi";
import { positionKeys } from "../query-keys";

export function useRestorePosition() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: restorePosition,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: positionKeys.all,
      });
    },
  });
}
