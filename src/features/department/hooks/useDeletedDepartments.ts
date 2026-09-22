import { useQuery } from "@tanstack/react-query";

import { getDeletedDepartments } from "../api/departmentApi";
import { departmentKeys } from "../query-keys";

export function useDeletedDepartments() {
  return useQuery({
    queryKey: departmentKeys.deleted(),
    queryFn: getDeletedDepartments,
  });
}
