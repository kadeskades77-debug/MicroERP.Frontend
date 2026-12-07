import { useQuery } from "@tanstack/react-query";

import { getTickets } from "../../ticket/api/ticketApi";
import { ticketKeys } from "../../ticket/query-keys";
import {
  TicketStatus,
  type TicketFilterDto,
} from "../../ticket/types/ticket.types";
import type { DashboardTicketsSection } from "../types/dashboard.types";
import { toDashboardQueryState } from "../utils/toDashboardQueryState";

const PENDING_TICKETS_FILTER: TicketFilterDto = {
  status: TicketStatus.Pending,
  pageNumber: 1,
  pageSize: 1,
};

export function useDashboardPendingTickets(
  enabled: boolean,
): DashboardTicketsSection {
  const query = useQuery({
    queryKey: ticketKeys.list(PENDING_TICKETS_FILTER),
    queryFn: () => getTickets(PENDING_TICKETS_FILTER),
    enabled,
  });

  const totalCount = query.data?.data?.totalCount ?? null;

  return toDashboardQueryState(
    query,
    totalCount,
    !query.isLoading && !query.isError && totalCount === null,
  );
}
