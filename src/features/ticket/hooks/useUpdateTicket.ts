import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateTicket } from "../api/ticketApi";
import { ticketKeys } from "../query-keys";

export function useUpdateTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: Parameters<typeof updateTicket>[1];
    }) => updateTicket(id, data),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: ticketKeys.detail(variables.id),
      });
      void queryClient.invalidateQueries({
        queryKey: ticketKeys.lists(),
      });
    },
  });
}
