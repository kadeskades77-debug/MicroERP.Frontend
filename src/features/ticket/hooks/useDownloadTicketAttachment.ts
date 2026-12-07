import { useMutation } from "@tanstack/react-query";

import { downloadTicketAttachment } from "../api/ticketAttachmentApi";

export function useDownloadTicketAttachment() {
  return useMutation({
    mutationFn: (attachmentId: number) =>
      downloadTicketAttachment(attachmentId),
  });
}
