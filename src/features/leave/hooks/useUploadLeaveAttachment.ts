import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createLeaveAttachment } from "../api/leaveAttachmentsApi";
import { leaveKeys } from "../query-keys";

export function useUploadLeaveAttachment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ leaveId, file }: { leaveId: number; file: File }) =>
      createLeaveAttachment(leaveId, file),

    onSuccess: (_result, { leaveId }) => {
      void queryClient.invalidateQueries({
        queryKey: leaveKeys.leaveAttachments(leaveId),
      });
    },
  });
}