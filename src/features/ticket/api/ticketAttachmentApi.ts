import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type { TicketAttachmentDto } from "../types/ticket.types";

export async function getTicketAttachments(
  ticketId: number,
): Promise<ApiResult<TicketAttachmentDto[]>> {
  const response = await apiClient.get<
    ApiResult<TicketAttachmentDto[]>
  >(`/ticketing/attachments/ticket/${ticketId}`);
  return response.data;
}

export async function uploadTicketAttachment(
  ticketId: number,
  file: File,
): Promise<ApiResult<TicketAttachmentDto>> {
  const formData = new FormData();
  formData.append("TicketId", String(ticketId));
  formData.append("File", file);

  const response = await apiClient.post<
    ApiResult<TicketAttachmentDto>
  >("/ticketing/attachments", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
}

export async function deleteTicketAttachment(
  id: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.delete<ApiResult<null>>(
    `/ticketing/attachments/${id}`,
  );
  return response.data;
}

export async function downloadTicketAttachment(
  id: number,
): Promise<Blob> {
  const response = await apiClient.get<Blob>(
    `/ticketing/attachments/${id}/download`,
    { responseType: "blob" },
  );
  return response.data;
}
