import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult, PagedResult } from "../../../services/api/types";
import type {
  AuditHistoryFilterDto,
  AuditHistoryLogDetailsDto,
  AuditHistoryLogDto,
} from "../types/auditHistory.types";

export const SEEDER_AUDIT_FILTER = {
  action: "Run",
  entityName: "AttendanceSeederController",
} as const;

export const auditHistoryKeys = {
  all: ["superadmin", "audit-history"] as const,
  list: (filter: AuditHistoryFilterDto) =>
    [...auditHistoryKeys.all, "list", filter] as const,
} as const;

export async function getAuditHistoryLogs(
  filter: AuditHistoryFilterDto,
): Promise<ApiResult<PagedResult<AuditHistoryLogDto>>> {
  const { data } = await apiClient.get<
    ApiResult<PagedResult<AuditHistoryLogDto>>
  >("/audit", { params: filter });
  return data;
}

export async function getAuditHistoryLogById(
  id: number,
): Promise<ApiResult<AuditHistoryLogDetailsDto>> {
  const { data } = await apiClient.get<ApiResult<AuditHistoryLogDetailsDto>>(
    `/audit/${id}`,
  );
  return data;
}
