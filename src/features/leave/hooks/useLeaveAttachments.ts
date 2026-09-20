import { useQuery } from "@tanstack/react-query";

import { getLeaveAttachments } from "../api/leaveAttachmentsApi";
import { leaveKeys } from "../query-keys";

export function useLeaveAttachments(leaveId: number) {
  return useQuery({
    queryKey: leaveKeys.leaveAttachments(leaveId),
    queryFn: () => getLeaveAttachments(leaveId),
    enabled: leaveId > 0,
  });
}