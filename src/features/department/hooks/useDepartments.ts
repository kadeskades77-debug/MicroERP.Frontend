import { useQuery } from "@tanstack/react-query";

import { getDepartments } from "../api/departmentApi";
import { departmentKeys } from "../query-keys";
import type { DepartmentListFilters } from "../types/department.types";

export function useDepartments(filters?: DepartmentListFilters) {
  return useQuery({
    queryKey: departmentKeys.list(filters),
    queryFn: () => getDepartments(filters),
  });
}
