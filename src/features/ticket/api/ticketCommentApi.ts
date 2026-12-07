import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type {
  AddTicketCommentDto,
  TicketCommentDto,
  UpdateTicketCommentDto,
} from "../types/ticket.types";

export async function getTicketComments(
  ticketId: number,
): Promise<ApiResult<TicketCommentDto[]>> {
  const response = await apiClient.get<
    ApiResult<TicketCommentDto[]>
  >(`/ticketing/comments/ticket/${ticketId}`);
  return response.data;
}

export async function createTicketComment(
  request: AddTicketCommentDto,
): Promise<ApiResult<TicketCommentDto>> {
  const response = await apiClient.post<
    ApiResult<TicketCommentDto>
  >("/ticketing/comments", request);
  return response.data;
}

export async function updateTicketComment(
  id: number,
  request: UpdateTicketCommentDto,
): Promise<ApiResult<TicketCommentDto>> {
  const response = await apiClient.put<
    ApiResult<TicketCommentDto>
  >(`/ticketing/comments/${id}`, request);
  return response.data;
}

export async function deleteTicketComment(
  id: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.delete<ApiResult<null>>(
    `/ticketing/comments/${id}`,
  );
  return response.data;
}
