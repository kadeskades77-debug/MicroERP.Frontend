import { useQuery } from "@tanstack/react-query";

import { getDeletedEmployees } from "../api/employeeApi";
import { employeeKeys } from "../query-keys";

export function useDeletedEmployees() {
  return useQuery({
    queryKey: employeeKeys.deleted(),
    queryFn: getDeletedEmployees,
  });
}
