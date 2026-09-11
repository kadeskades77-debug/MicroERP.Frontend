export const leaveKeys = {
  all: ["leave"] as const,
  summary: (filter: {
    year?: number;
    employeeId?: number;
    departmentId?: number;
  }) => [...leaveKeys.all, "summary", filter] as const,
  balanceSummary: (filter: {
    year?: number;
    employeeId?: number;
    departmentId?: number;
  }) => [...leaveKeys.all, "balanceSummary", filter] as const,
} as const;
