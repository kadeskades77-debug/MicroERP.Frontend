import { useQuery } from "@tanstack/react-query";

import { getEmployeeDocumentDashboard } from "../api/employeeDocumentApi";
import { employeeDocumentKeys } from "../query-keys";

export function useEmployeeDocumentsDashboard() {
  return useQuery({
    queryKey: employeeDocumentKeys.dashboard,
    queryFn: () => getEmployeeDocumentDashboard(),
  });
}
