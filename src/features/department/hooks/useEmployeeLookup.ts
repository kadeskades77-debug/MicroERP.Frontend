import { useQuery } from "@tanstack/react-query";

import { getEmployeeLookup } from "../api/departmentApi";
import { departmentKeys } from "../query-keys";

export function useEmployeeLookup() {
  return useQuery({
    queryKey: [...departmentKeys.all, "employeeLookup"],
    queryFn: getEmployeeLookup,
  });
}
