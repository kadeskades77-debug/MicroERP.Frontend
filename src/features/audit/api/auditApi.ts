import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type {
  AuditLogDto,
  AuditLogDetailsDto,
  AuditLogFilterDto,
  PagedResult,
} from "../types/audit.types";

export async function getAuditLogs(
  filter: AuditLogFilterDto,
): Promise<ApiResult<PagedResult<AuditLogDto>>> {
  const { data } = await apiClient.get<ApiResult<PagedResult<AuditLogDto>>>(
    "/audit",
    { params: filter },
  );
  return data;
}

export async function getAuditLogById(
  id: number,
): Promise<ApiResult<AuditLogDetailsDto>> {
  const { data } = await apiClient.get<ApiResult<AuditLogDetailsDto>>(
    `/audit/${id}`,
  );
  return data;
}

export async function getEmployeeActivity(
  employeeId: number,
  pageNumber: number,
  pageSize: number,
): Promise<ApiResult<PagedResult<AuditLogDto>>> {
  const { data } = await apiClient.get<ApiResult<PagedResult<AuditLogDto>>>(
    `/audit/employee/${employeeId}`,
    { params: { pageNumber, pageSize } },
  );
  return data;
}
