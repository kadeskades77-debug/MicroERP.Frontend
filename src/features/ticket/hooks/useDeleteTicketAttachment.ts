import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deleteTicketAttachment } from "../api/ticketAttachmentApi";
import { ticketKeys } from "../query-keys";

export function useDeleteTicketAttachment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id }: { id: number; ticketId: number }) =>
      deleteTicketAttachment(id),
    onSuccess: (_result, variables) => {
      void queryClient.invalidateQueries({
        queryKey: ticketKeys.attachmentsList(
          variables.ticketId,
        ),
      });
      void queryClient.invalidateQueries({
        queryKey: ticketKeys.historyList(variables.ticketId),
      });
    },
  });
}
