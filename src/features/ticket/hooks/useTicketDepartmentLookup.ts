import { useQuery } from "@tanstack/react-query";

import { permissions, useHasPermission } from "../../../app/authorization";
import { getTicketDepartmentLookup } from "../api/ticketAssignmentApi";
import { ticketKeys } from "../query-keys";

export function useTicketDepartmentLookup() {
  const canAssignmentAssign = useHasPermission(
    permissions.ticket.assignmentAssign,
  );
  const canTicketAssign = useHasPermission(permissions.ticket.assign);

  return useQuery({
    queryKey: ticketKeys.ticketDepartmentLookup(),
    queryFn: ({ signal }) => getTicketDepartmentLookup({ signal }),
    enabled: canAssignmentAssign && canTicketAssign,
  });
}
