import { useQuery } from "@tanstack/react-query";

import { getDeletedPositions } from "../api/positionApi";
import { positionKeys } from "../query-keys";
import type { PositionListFilters } from "../types/position.types";

export function useDeletedPositions(filters?: PositionListFilters) {
  return useQuery({
    queryKey: positionKeys.deleted(filters),
    queryFn: () => getDeletedPositions(filters),
  });
}
