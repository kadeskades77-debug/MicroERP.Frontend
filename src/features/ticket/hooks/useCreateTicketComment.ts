import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createTicketComment } from "../api/ticketCommentApi";
import { ticketKeys } from "../query-keys";
import type { AddTicketCommentDto } from "../types/ticket.types";

export function useCreateTicketComment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: AddTicketCommentDto) =>
      createTicketComment(dto),
    onSuccess: (_result, variables) => {
      void queryClient.invalidateQueries({
        queryKey: ticketKeys.commentsList(variables.ticketId),
      });
      void queryClient.invalidateQueries({
        queryKey: ticketKeys.historyList(variables.ticketId),
      });
    },
  });
}
