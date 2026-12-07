import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createSpecialLeaveAttachment } from "../api/leaveAttachmentsApi";
import { leaveKeys } from "../query-keys";

export function useUploadSpecialLeaveAttachment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ leaveId, file }: { leaveId: number; file: File }) =>
      createSpecialLeaveAttachment(leaveId, file),

    onSuccess: (_result, { leaveId }) => {
      void queryClient.invalidateQueries({
        queryKey: leaveKeys.specialLeaveAttachments(leaveId),
      });
    },
  });
}