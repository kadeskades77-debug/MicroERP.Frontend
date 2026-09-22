import { useQuery } from "@tanstack/react-query";

import { getDepartmentLookup } from "../api/departmentApi";
import { departmentKeys } from "../query-keys";

export function useDepartmentLookup() {
  return useQuery({
    queryKey: departmentKeys.lookup(),
    queryFn: getDepartmentLookup,
  });
}
