import { useQuery } from "@tanstack/react-query";

import { getPositionById } from "../api/positionApi";
import { positionKeys } from "../query-keys";

export function usePosition(id: number) {
  return useQuery({
    queryKey: positionKeys.detail(id),
    queryFn: () => getPositionById(id),
    enabled: id > 0,
  });
}
