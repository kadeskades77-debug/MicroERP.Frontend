import type { AuditLogFilterDto } from "./types/audit.types";

export const auditKeys = {
  all: ["audit"] as const,
  logs: (filter: AuditLogFilterDto) =>
    [...auditKeys.all, "logs", filter] as const,
  detail: (id: number) => [...auditKeys.all, "detail", id] as const,
  employeeActivity: (employeeId: number, pageNumber: number, pageSize: number) =>
    [...auditKeys.all, "employeeActivity", employeeId, pageNumber, pageSize] as const,
  myActivity: (pageNumber: number, pageSize: number) =>
    [...auditKeys.all, "myActivity", pageNumber, pageSize] as const,
} as const;
