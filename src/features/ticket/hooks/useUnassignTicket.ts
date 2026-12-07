import { useMutation, useQueryClient } from "@tanstack/react-query";

import { unassignTicket } from "../api/ticketAssignmentApi";
import { ticketKeys } from "../query-keys";
import type { UnassignTicketDto } from "../types/ticket.types";

export function useUnassignTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: UnassignTicketDto) => unassignTicket(dto),
    onSuccess: (_result, variables) => {
      void queryClient.invalidateQueries({
        queryKey: ticketKeys.detail(variables.ticketId),
      });
      void queryClient.invalidateQueries({
        queryKey: ticketKeys.lists(),
      });
      void queryClient.invalidateQueries({
        queryKey: ticketKeys.assignmentsList(variables.ticketId),
      });
      void queryClient.invalidateQueries({
        queryKey: ticketKeys.historyList(variables.ticketId),
      });
    },
  });
}
