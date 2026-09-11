import { useQuery } from "@tanstack/react-query";

import { getEmployeeById } from "../api/employeeApi";
import { employeeKeys } from "../query-keys";

export function useEmployee(id: number) {
  return useQuery({
    queryKey: employeeKeys.detail(id),
    queryFn: () => getEmployeeById(id),
    enabled: id > 0,
  });
}
