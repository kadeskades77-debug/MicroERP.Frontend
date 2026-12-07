import { useQuery } from "@tanstack/react-query";

import { positionKeys } from "../../position/query-keys";
import { getPositionLookup } from "../api/employeeApi";

export function usePositionLookup() {
  return useQuery({
    queryKey: positionKeys.lookup(),
    queryFn: getPositionLookup,
  });
}
