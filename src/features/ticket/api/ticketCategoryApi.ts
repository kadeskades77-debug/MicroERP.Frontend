import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type {
  CreateTicketCategoryDto,
  TicketCategoryDto,
  UpdateTicketCategoryDto,
} from "../types/ticket.types";

export async function getTicketCategories(): Promise<
  ApiResult<TicketCategoryDto[]>
> {
  const response = await apiClient.get<
    ApiResult<TicketCategoryDto[]>
  >("/ticketing/categories");
  return response.data;
}

export async function getTicketCategoryById(
  id: number,
): Promise<ApiResult<TicketCategoryDto>> {
  const response = await apiClient.get<
    ApiResult<TicketCategoryDto>
  >(`/ticketing/categories/${id}`);
  return response.data;
}

export async function createTicketCategory(
  request: CreateTicketCategoryDto,
): Promise<ApiResult<TicketCategoryDto>> {
  const response = await apiClient.post<
    ApiResult<TicketCategoryDto>
  >("/ticketing/categories", request);
  return response.data;
}

export async function updateTicketCategory(
  id: number,
  request: UpdateTicketCategoryDto,
): Promise<ApiResult<TicketCategoryDto>> {
  const response = await apiClient.patch<
    ApiResult<TicketCategoryDto>
  >(`/ticketing/categories/${id}`, request);
  return response.data;
}

export async function deleteTicketCategory(
  id: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.delete<ApiResult<null>>(
    `/ticketing/categories/${id}`,
  );
  return response.data;
}
