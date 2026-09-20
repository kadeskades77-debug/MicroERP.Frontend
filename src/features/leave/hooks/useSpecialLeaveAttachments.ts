import { useQuery } from "@tanstack/react-query";

import { getSpecialLeaveAttachments } from "../api/leaveAttachmentsApi";
import { leaveKeys } from "../query-keys";

export function useSpecialLeaveAttachments(leaveId: number) {
  return useQuery({
    queryKey: leaveKeys.specialLeaveAttachments(leaveId),
    queryFn: () => getSpecialLeaveAttachments(leaveId),
    enabled: leaveId > 0,
  });
}