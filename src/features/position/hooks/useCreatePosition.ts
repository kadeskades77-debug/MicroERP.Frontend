import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createPosition } from "../api/positionApi";
import { positionKeys } from "../query-keys";

export function useCreatePosition() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createPosition,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: positionKeys.lists(),
      });
    },
  });
}
