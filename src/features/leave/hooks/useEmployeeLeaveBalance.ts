import { useQuery } from "@tanstack/react-query";

import { getLeaveBalancesByEmployee } from "../api/leaveApi";
import { leaveKeys } from "../query-keys";

export function useEmployeeLeaveBalance(employeeId: number, year: number) {
  return useQuery({
    queryKey: leaveKeys.employeeBalance(employeeId, year),
    queryFn: () => getLeaveBalancesByEmployee(employeeId, year),
    enabled: employeeId > 0 && year > 0,
  });
}
