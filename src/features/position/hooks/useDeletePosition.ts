import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deletePosition } from "../api/positionApi";
import { positionKeys } from "../query-keys";

export function useDeletePosition() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deletePosition,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: positionKeys.lists(),
      });
      void queryClient.invalidateQueries({
        queryKey: positionKeys.all,
      });
    },
  });
}
