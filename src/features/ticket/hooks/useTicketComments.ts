import { useQuery } from "@tanstack/react-query";

import { getTicketComments } from "../api/ticketCommentApi";
import { ticketKeys } from "../query-keys";

export function useTicketComments(ticketId: number) {
  return useQuery({
    queryKey: ticketKeys.commentsList(ticketId),
    queryFn: () => getTicketComments(ticketId),
    enabled: ticketId > 0,
  });
}
