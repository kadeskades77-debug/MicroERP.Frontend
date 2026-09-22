import { useQuery } from "@tanstack/react-query";

import { getPositions } from "../api/positionApi";
import { positionKeys } from "../query-keys";
import type { PositionListFilters } from "../types/position.types";

export function usePositions(filters?: PositionListFilters) {
  return useQuery({
    queryKey: positionKeys.list(filters),
    queryFn: () => getPositions(filters),
  });
}
