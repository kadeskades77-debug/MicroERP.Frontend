import { useMutation, useQueryClient } from "@tanstack/react-query";

import { uploadTicketAttachment } from "../api/ticketAttachmentApi";
import { ticketKeys } from "../query-keys";

export function useUploadTicketAttachment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      ticketId,
      file,
    }: {
      ticketId: number;
      file: File;
    }) => uploadTicketAttachment(ticketId, file),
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
