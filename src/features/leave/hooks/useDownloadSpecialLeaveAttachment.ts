import { useMutation } from "@tanstack/react-query";

import { downloadSpecialLeaveAttachment } from "../api/leaveAttachmentsApi";

export function useDownloadSpecialLeaveAttachment() {
  return useMutation({
    mutationFn: (attachmentId: number) =>
      downloadSpecialLeaveAttachment(attachmentId),
  });
}