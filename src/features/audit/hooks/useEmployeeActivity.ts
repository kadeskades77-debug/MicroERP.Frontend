import { useQuery } from "@tanstack/react-query";

import { getEmployeeActivity } from "../api/auditApi";
import { auditKeys } from "../query-keys";

export function useEmployeeActivity(
  employeeId: number,
  pageNumber: number,
  pageSize: number,
) {
  return useQuery({
    queryKey: auditKeys.employeeActivity(employeeId, pageNumber, pageSize),
    queryFn: () => getEmployeeActivity(employeeId, pageNumber, pageSize),
    enabled: employeeId > 0,
  });
}
