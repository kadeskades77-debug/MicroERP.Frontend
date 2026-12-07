import { useQuery } from "@tanstack/react-query";

import { permissions, useHasPermission } from "../../../app/authorization";
import { getDepartmentEmployeeLookup } from "../api/ticketAssignmentApi";
import { ticketKeys } from "../query-keys";

export function useDepartmentEmployeeLookup(departmentId: number | null) {
  const canAssignmentAssign = useHasPermission(
    permissions.ticket.assignmentAssign,
  );
  const canTicketAssign = useHasPermission(permissions.ticket.assign);

  return useQuery({
    queryKey: ticketKeys.departmentEmployeeLookup(departmentId ?? 0),
    queryFn: ({ signal }) =>
      getDepartmentEmployeeLookup(departmentId ?? 0, { signal }),
    enabled:
      canAssignmentAssign &&
      canTicketAssign &&
      departmentId != null &&
      departmentId > 0,
  });
}
