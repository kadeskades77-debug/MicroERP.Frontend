import { useQuery } from "@tanstack/react-query";

import { getTickets } from "../api/ticketApi";
import { ticketKeys } from "../query-keys";
import type { TicketFilterDto } from "../types/ticket.types";

export function useTickets(filters?: TicketFilterDto) {
  return useQuery({
    queryKey: ticketKeys.list(filters),
    queryFn: () => getTickets(filters),
  });
}
