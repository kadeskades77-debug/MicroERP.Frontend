import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import {
  toTicketPriorityParam,
  toTicketStatusParam,
  type ChangeTicketPriorityDto,
  type ChangeTicketStatusDto,
  type CreateTicketDto,
  type TicketActionDto,
  type TicketDto,
  type TicketFilterDto,
  type UpdateTicketDto,
  type PagedResult,
} from "../types/ticket.types";

export async function createTicket(
  request: CreateTicketDto,
): Promise<ApiResult<TicketDto>> {
  const response = await apiClient.post<ApiResult<TicketDto>>(
    "/ticketing/tickets",
    request,
  );
  return response.data;
}

export async function getTicketById(
  id: number,
): Promise<ApiResult<TicketDto>> {
  const response = await apiClient.get<ApiResult<TicketDto>>(
    `/ticketing/tickets/${id}`,
  );
  return response.data;
}

export interface GetTicketsRequestOptions {
  signal?: AbortSignal;
  timeout?: number;
}

export async function getTickets(
  filters?: TicketFilterDto,
  options?: GetTicketsRequestOptions,
): Promise<ApiResult<PagedResult<TicketDto>>> {
  const response = await apiClient.get<ApiResult<PagedResult<TicketDto>>>(
    "/ticketing/tickets",
    {
      params: {
        search: filters?.search,
        status: toTicketStatusParam(filters?.status),
        priority: toTicketPriorityParam(filters?.priority),
        categoryId: filters?.categoryId,
        assignedToEmployeeId: filters?.assignedToEmployeeId,
        assignedDepartmentId: filters?.assignedDepartmentId,
        fromDate: filters?.fromDate,
        toDate: filters?.toDate,
        awaitingTriage: filters?.awaitingTriage,
        myDepartment: filters?.myDepartment,
        pageNumber: filters?.pageNumber ?? 1,
        pageSize: filters?.pageSize ?? 20,
      },
      signal: options?.signal,
      timeout: options?.timeout,
    },
  );
  return response.data;
}

export async function updateTicket(
  id: number,
  request: UpdateTicketDto,
): Promise<ApiResult<TicketDto>> {
  const response = await apiClient.patch<ApiResult<TicketDto>>(
    `/ticketing/tickets/${id}`,
    request,
  );
  return response.data;
}

export async function deleteTicket(id: number): Promise<ApiResult<null>> {
  const response = await apiClient.delete<ApiResult<null>>(
    `/ticketing/tickets/${id}`,
  );
  return response.data;
}

export async function changeTicketStatus(
  request: ChangeTicketStatusDto,
): Promise<ApiResult<TicketDto>> {
  const response = await apiClient.patch<ApiResult<TicketDto>>(
    "/ticketing/tickets/status",
    request,
  );
  return response.data;
}

export async function changeTicketPriority(
  request: ChangeTicketPriorityDto,
): Promise<ApiResult<TicketDto>> {
  const response = await apiClient.patch<ApiResult<TicketDto>>(
    "/ticketing/tickets/priority",
    request,
  );
  return response.data;
}

export async function startTicket(
  request: TicketActionDto,
): Promise<ApiResult<TicketDto>> {
  const response = await apiClient.post<ApiResult<TicketDto>>(
    "/ticketing/tickets/start",
    request,
  );
  return response.data;
}

export async function resolveTicket(
  request: TicketActionDto,
): Promise<ApiResult<TicketDto>> {
  const response = await apiClient.post<ApiResult<TicketDto>>(
    "/ticketing/tickets/resolve",
    request,
  );
  return response.data;
}

export async function closeTicket(
  request: TicketActionDto,
): Promise<ApiResult<TicketDto>> {
  const response = await apiClient.post<ApiResult<TicketDto>>(
    "/ticketing/tickets/close",
    request,
  );
  return response.data;
}

export async function reopenTicket(
  request: TicketActionDto,
): Promise<ApiResult<TicketDto>> {
  const response = await apiClient.post<ApiResult<TicketDto>>(
    "/ticketing/tickets/reopen",
    request,
  );
  return response.data;
}
