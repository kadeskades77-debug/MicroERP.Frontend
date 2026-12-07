import { useQuery } from "@tanstack/react-query";

import { getLeaveAttachments } from "../api/leaveAttachmentsApi";
import { leaveKeys } from "../query-keys";

export function useLeaveAttachments(
  leaveId: number,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: leaveKeys.leaveAttachments(leaveId),
    queryFn: async () => {
      const result = await getLeaveAttachments(leaveId);
      if (!result.success) {
        throw new Error(result.message || "Failed to load leave attachments");
      }
      return result;
    },
    enabled: leaveId > 0 && (options?.enabled ?? true),
  });
}