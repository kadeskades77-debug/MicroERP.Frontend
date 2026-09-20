import { useMutation } from "@tanstack/react-query";

import { downloadLeaveAttachment } from "../api/leaveAttachmentsApi";

export function useDownloadLeaveAttachment() {
  return useMutation({
    mutationFn: (attachmentId: number) =>
      downloadLeaveAttachment(attachmentId),
  });
}