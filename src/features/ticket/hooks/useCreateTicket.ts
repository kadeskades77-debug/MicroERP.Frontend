import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createTicket } from "../api/ticketApi";
import { ticketKeys } from "../query-keys";

export function useCreateTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createTicket,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ticketKeys.lists(),
      });
    },
  });
}
