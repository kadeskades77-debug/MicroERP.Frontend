export const auditKeys = {
  all: ["audit"] as const,
  logs: (filter: { pageNumber: number; pageSize: number }) =>
    [...auditKeys.all, "logs", filter] as const,
} as const;
