import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type { AuditLogDto, PagedResult } from "../types/audit.types";

export async function getMyActivity(
  pageNumber: number,
  pageSize: number,
): Promise<ApiResult<PagedResult<AuditLogDto>>> {
  const { data } = await apiClient.get<ApiResult<PagedResult<AuditLogDto>>>(
    "/my-employee/activity",
    { params: { pageNumber, pageSize } },
  );
  return data;
}
