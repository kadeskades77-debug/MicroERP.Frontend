import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deleteTicketComment } from "../api/ticketCommentApi";
import { ticketKeys } from "../query-keys";

export function useDeleteTicketComment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id }: { id: number; ticketId: number }) =>
      deleteTicketComment(id),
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
