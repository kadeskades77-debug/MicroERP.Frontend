import { useQuery } from "@tanstack/react-query";

import { getTicketCategoryById } from "../api/ticketCategoryApi";
import { ticketKeys } from "../query-keys";

export function useTicketCategory(id: number) {
  return useQuery({
    queryKey: ticketKeys.category(id),
    queryFn: () => getTicketCategoryById(id),
    enabled: id > 0,
  });
}
