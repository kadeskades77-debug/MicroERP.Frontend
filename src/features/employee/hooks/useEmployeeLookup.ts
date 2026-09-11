import { useQuery } from "@tanstack/react-query";

import { getEmployeeLookup } from "../api/employeeApi";
import { employeeKeys } from "../query-keys";

export function useEmployeeLookup() {
  return useQuery({
    queryKey: employeeKeys.lookup(),
    queryFn: getEmployeeLookup,
  });
}
