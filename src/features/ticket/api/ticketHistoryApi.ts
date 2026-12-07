import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type { TicketHistoryDto } from "../types/ticket.types";

export async function getTicketHistory(
  ticketId: number,
): Promise<ApiResult<TicketHistoryDto[]>> {
  const response = await apiClient.get<
    ApiResult<TicketHistoryDto[]>
  >(`/ticketing/history/ticket/${ticketId}`);
  return response.data;
}
