import { useQuery } from "@tanstack/react-query";

import { getSpecialLeaveAttachments } from "../api/leaveAttachmentsApi";
import { leaveKeys } from "../query-keys";

export function useSpecialLeaveAttachments(
  leaveId: number,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: leaveKeys.specialLeaveAttachments(leaveId),
    queryFn: async () => {
      const result = await getSpecialLeaveAttachments(leaveId);
      if (!result.success) {
        throw new Error(
          result.message || "Failed to load special leave attachments",
        );
      }
      return result;
    },
    enabled: leaveId > 0 && (options?.enabled ?? true),
  });
}