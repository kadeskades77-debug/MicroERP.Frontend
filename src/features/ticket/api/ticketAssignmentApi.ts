import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type {
  AssignTicketDto,
  TicketAssignmentDto,
  TicketDto,
  UnassignTicketDto,
} from "../types/ticket.types";

export async function assignTicket(
  request: AssignTicketDto,
): Promise<ApiResult<TicketDto>> {
  const response = await apiClient.post<ApiResult<TicketDto>>(
    "/ticketing/assignments",
    request,
  );
  return response.data;
}

export async function unassignTicket(
  request: UnassignTicketDto,
): Promise<ApiResult<TicketDto>> {
  const response = await apiClient.delete<ApiResult<TicketDto>>(
    "/ticketing/assignments",
    { data: request },
  );
  return response.data;
}

export async function getTicketAssignments(
  ticketId: number,
): Promise<ApiResult<TicketAssignmentDto[]>> {
  const response = await apiClient.get<
    ApiResult<TicketAssignmentDto[]>
  >(`/ticketing/assignments/ticket/${ticketId}`);
  return response.data;
}

// =========================================================
// Department Employee Lookup (D-11)
// =========================================================
// Scoped active-employee lookup used by the triage/routing
// workflow to pick an optional assignee within a department.

export interface TicketAssignmentLookupDto {
  value: string;
  text: string;
}

export async function getDepartmentEmployeeLookup(
  departmentId: number,
  options?: { signal?: AbortSignal },
): Promise<ApiResult<TicketAssignmentLookupDto[]>> {
  const response = await apiClient.get<
    ApiResult<TicketAssignmentLookupDto[]>
  >("/ticketing/assignments/employees/lookup", {
    params: { departmentId },
    signal: options?.signal,
  });
  return response.data;
}

// =========================================================
// Department Lookup (D-11)
// =========================================================
// Scoped lookup used by the triage/routing workflow to select the
// responsible department without requiring HR department-view
// permissions.

export async function getTicketDepartmentLookup(
  options?: { signal?: AbortSignal },
): Promise<ApiResult<TicketAssignmentLookupDto[]>> {
  const response = await apiClient.get<
    ApiResult<TicketAssignmentLookupDto[]>
  >("/ticketing/assignments/departments/lookup", {
    signal: options?.signal,
  });
  return response.data;
}
