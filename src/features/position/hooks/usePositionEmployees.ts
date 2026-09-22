import { useQuery } from "@tanstack/react-query";

import { getPositionEmployees } from "../api/positionApi";
import { positionKeys } from "../query-keys";

export function usePositionEmployees(positionId: number) {
  return useQuery({
    queryKey: positionKeys.employees(positionId),
    queryFn: () => getPositionEmployees(positionId),
    enabled: positionId > 0,
  });
}
