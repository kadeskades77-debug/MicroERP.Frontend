import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updatePosition } from "../api/positionApi";
import { positionKeys } from "../query-keys";

export function useUpdatePosition() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: Parameters<typeof updatePosition>[1];
    }) => updatePosition(id, data),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: positionKeys.detail(variables.id),
      });
      void queryClient.invalidateQueries({
        queryKey: positionKeys.lists(),
      });
    },
  });
}
