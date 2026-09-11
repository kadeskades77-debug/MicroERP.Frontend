import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type {
  AuditLogDto,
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
