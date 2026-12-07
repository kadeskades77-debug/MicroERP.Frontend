import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deleteTicketCategory } from "../api/ticketCategoryApi";
import { ticketKeys } from "../query-keys";

export function useDeleteTicketCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteTicketCategory,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ticketKeys.categories(),
      });
      void queryClient.invalidateQueries({
        queryKey: ticketKeys.lists(),
      });
      // Ticket details embed the denormalized categoryName.
      void queryClient.invalidateQueries({
        queryKey: ticketKeys.details(),
      });
    },
  });
}
