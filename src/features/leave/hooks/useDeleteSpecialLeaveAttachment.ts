import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deleteSpecialLeaveAttachment } from "../api/leaveAttachmentsApi";
import { leaveKeys } from "../query-keys";

export function useDeleteSpecialLeaveAttachment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      leaveId,
      attachmentId,
    }: {
      leaveId: number;
      attachmentId: number;
    }) => deleteSpecialLeaveAttachment(attachmentId),

    onSuccess: (_result, variables) => {
      void queryClient.invalidateQueries({
        queryKey: leaveKeys.specialLeaveAttachments(variables.leaveId),
      });
    },
  });
}