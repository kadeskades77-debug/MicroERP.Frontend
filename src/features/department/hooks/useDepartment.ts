import { useQuery } from "@tanstack/react-query";

import { getDepartmentById } from "../api/departmentApi";
import { departmentKeys } from "../query-keys";

export function useDepartment(id: number) {
  return useQuery({
    queryKey: departmentKeys.detail(id),
    queryFn: () => getDepartmentById(id),
    enabled: id > 0,
  });
}
