import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deleteLeaveAttachment } from "../api/leaveAttachmentsApi";
import { leaveKeys } from "../query-keys";

export function useDeleteLeaveAttachment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      leaveId,
      attachmentId,
    }: {
      leaveId: number;
      attachmentId: number;
    }) => deleteLeaveAttachment(attachmentId),

    onSuccess: (_result, variables) => {
      void queryClient.invalidateQueries({
        queryKey: leaveKeys.leaveAttachments(variables.leaveId),
      });
    },
  });
}