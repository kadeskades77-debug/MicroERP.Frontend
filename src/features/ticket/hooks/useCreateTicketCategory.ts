import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createTicketCategory } from "../api/ticketCategoryApi";
import { ticketKeys } from "../query-keys";
import type { CreateTicketCategoryDto } from "../types/ticket.types";

export function useCreateTicketCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: CreateTicketCategoryDto) =>
      createTicketCategory(dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ticketKeys.categories(),
      });
    },
  });
}
