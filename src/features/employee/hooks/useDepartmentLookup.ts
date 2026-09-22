import { useQuery } from "@tanstack/react-query";

import { getDepartmentLookup } from "../api/employeeApi";
import { employeeKeys } from "../query-keys";

export function useDepartmentLookup() {
  return useQuery({
    queryKey: [...employeeKeys.all, "departmentLookup"],
    queryFn: getDepartmentLookup,
  });
}
