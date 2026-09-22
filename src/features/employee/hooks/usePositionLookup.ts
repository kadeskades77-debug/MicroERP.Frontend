import { useQuery } from "@tanstack/react-query";

import { getPositionLookup } from "../api/employeeApi";
import { employeeKeys } from "../query-keys";

export function usePositionLookup() {
  return useQuery({
    queryKey: employeeKeys.positionLookup(),
    queryFn: getPositionLookup,
  });
}
