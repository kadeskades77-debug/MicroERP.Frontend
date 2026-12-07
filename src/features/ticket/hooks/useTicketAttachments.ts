import { useQuery } from "@tanstack/react-query";

import { getTicketAttachments } from "../api/ticketAttachmentApi";
import { ticketKeys } from "../query-keys";

export function useTicketAttachments(ticketId: number) {
  return useQuery({
    queryKey: ticketKeys.attachmentsList(ticketId),
    queryFn: () => getTicketAttachments(ticketId),
    enabled: ticketId > 0,
  });
}
