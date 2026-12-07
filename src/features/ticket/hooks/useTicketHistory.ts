import { useQuery } from "@tanstack/react-query";

import { getTicketHistory } from "../api/ticketHistoryApi";
import { ticketKeys } from "../query-keys";

export function useTicketHistory(ticketId: number, enabled = true) {
  return useQuery({
    queryKey: ticketKeys.historyList(ticketId),
    queryFn: () => getTicketHistory(ticketId),
    enabled: enabled && ticketId > 0,
  });
}
