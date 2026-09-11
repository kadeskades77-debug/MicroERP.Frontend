import { useQuery } from "@tanstack/react-query";

import { getEmployees } from "../api/employeeApi";
import { employeeKeys } from "../query-keys";
import type { EmployeeListFilters } from "../types/employee.types";

export function useEmployees(filters?: EmployeeListFilters) {
  return useQuery({
    queryKey: employeeKeys.list(filters),
    queryFn: () => getEmployees(filters),
  });
}
