import { useQuery } from "@tanstack/react-query";
import { getWorkforceHistory } from "../api/workforceHistoryApi";
import { workforceHistoryKeys } from "../query-keys";

export function useWorkforceHistory() {
  return useQuery({
    queryKey: workforceHistoryKeys.list(),
    queryFn: () => getWorkforceHistory(),
  });
}
