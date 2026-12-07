import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deleteTicket } from "../api/ticketApi";
import { ticketKeys } from "../query-keys";

export function useDeleteTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteTicket,
    onSuccess: (_result, variables) => {
      void queryClient.invalidateQueries({
        queryKey: ticketKeys.lists(),
      });
      void queryClient.invalidateQueries({
        queryKey: ticketKeys.detail(variables),
      });
    },
  });
}
