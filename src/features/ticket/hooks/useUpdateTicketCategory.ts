import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateTicketCategory } from "../api/ticketCategoryApi";
import { ticketKeys } from "../query-keys";
import type { UpdateTicketCategoryDto } from "../types/ticket.types";

export function useUpdateTicketCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      dto,
    }: {
      id: number;
      dto: UpdateTicketCategoryDto;
    }) => updateTicketCategory(id, dto),
    onSuccess: (_result, variables) => {
      void queryClient.invalidateQueries({
        queryKey: ticketKeys.category(variables.id),
      });
      void queryClient.invalidateQueries({
        queryKey: ticketKeys.categories(),
      });
      // Ticket lists and details embed the denormalized categoryName.
      void queryClient.invalidateQueries({
        queryKey: ticketKeys.lists(),
      });
      void queryClient.invalidateQueries({
        queryKey: ticketKeys.details(),
      });
    },
  });
}
