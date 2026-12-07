import { useQuery } from "@tanstack/react-query";

import { getTicketAssignments } from "../api/ticketAssignmentApi";
import { ticketKeys } from "../query-keys";

export function useTicketAssignments(ticketId: number) {
  return useQuery({
    queryKey: ticketKeys.assignmentsList(ticketId),
    queryFn: () => getTicketAssignments(ticketId),
    enabled: ticketId > 0,
  });
}
