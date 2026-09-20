import { useQuery } from "@tanstack/react-query";

import { getLeavesByEmployee } from "../api/leaveApi";
import { leaveKeys } from "../query-keys";

export function useEmployeeLeaves(employeeId: number) {
  return useQuery({
    queryKey: leaveKeys.list(employeeId),
    queryFn: () => getLeavesByEmployee(employeeId),
    enabled: employeeId > 0,
  });
}
