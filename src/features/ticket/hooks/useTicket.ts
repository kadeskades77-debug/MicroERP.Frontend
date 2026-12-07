import { useQuery } from "@tanstack/react-query";

import { getTicketById } from "../api/ticketApi";
import { ticketKeys } from "../query-keys";

export function useTicket(id: number) {
  return useQuery({
    queryKey: ticketKeys.detail(id),
    queryFn: () => getTicketById(id),
    enabled: id > 0,
  });
}
