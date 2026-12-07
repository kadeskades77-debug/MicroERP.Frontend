import { useQuery } from "@tanstack/react-query";

import { permissions, useHasPermission } from "../../../app/authorization";
import { getEmployeeReportsSummary } from "../api/employeeApi";
import { employeeKeys } from "../query-keys";

export function useEmployeeReportsSummary(
  options?: { enabled?: boolean },
) {
  const canView = useHasPermission(permissions.employee.view);

  return useQuery({
    queryKey: employeeKeys.summary(),
    queryFn: getEmployeeReportsSummary,
    enabled: canView && (options?.enabled ?? true),
  });
}
