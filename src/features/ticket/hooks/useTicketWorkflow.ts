import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  changeTicketPriority,
  changeTicketStatus,
  closeTicket,
  reopenTicket,
  resolveTicket,
  startTicket,
} from "../api/ticketApi";
import { ticketKeys } from "../query-keys";

export function useTicketWorkflow() {
  const queryClient = useQueryClient();

  function invalidate(ticketId: number) {
    void queryClient.invalidateQueries({
      queryKey: ticketKeys.detail(ticketId),
    });
    void queryClient.invalidateQueries({
      queryKey: ticketKeys.lists(),
    });
    void queryClient.invalidateQueries({
      queryKey: ticketKeys.historyList(ticketId),
    });
  }

  const changeStatus = useMutation({
    mutationFn: changeTicketStatus,
    onSuccess: (_data, variables) => invalidate(variables.ticketId),
  });

  const changePriority = useMutation({
    mutationFn: changeTicketPriority,
    onSuccess: (_data, variables) => invalidate(variables.ticketId),
  });

  const start = useMutation({
    mutationFn: startTicket,
    onSuccess: (_data, variables) => invalidate(variables.ticketId),
  });

  const resolve = useMutation({
    mutationFn: resolveTicket,
    onSuccess: (_data, variables) => invalidate(variables.ticketId),
  });

  const close = useMutation({
    mutationFn: closeTicket,
    onSuccess: (_data, variables) => invalidate(variables.ticketId),
  });

  const reopen = useMutation({
    mutationFn: reopenTicket,
    onSuccess: (_data, variables) => invalidate(variables.ticketId),
  });

  return { changeStatus, changePriority, start, resolve, close, reopen };
}
