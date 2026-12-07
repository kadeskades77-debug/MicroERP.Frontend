import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateTicketComment } from "../api/ticketCommentApi";
import { ticketKeys } from "../query-keys";
import type { UpdateTicketCommentDto } from "../types/ticket.types";

export function useUpdateTicketComment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      dto,
    }: {
      id: number;
      ticketId: number;
      dto: UpdateTicketCommentDto;
    }) => updateTicketComment(id, dto),
    onSuccess: (_result, variables) => {
      void queryClient.invalidateQueries({
        queryKey: ticketKeys.commentsList(
          variables.ticketId,
        ),
      });
      void queryClient.invalidateQueries({
        queryKey: ticketKeys.historyList(variables.ticketId),
      });
    },
  });
}
