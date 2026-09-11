export const payrollKeys = {
  all: ["payroll"] as const,
  periods: () => [...payrollKeys.all, "periods"] as const,
  summary: (filter: { payrollPeriodId: number; departmentId?: number; status?: number }) =>
    [...payrollKeys.all, "summary", filter] as const,
  statistics: (filter: { payrollPeriodId: number; departmentId?: number }) =>
    [...payrollKeys.all, "statistics", filter] as const,
  trend: (filter: { year: number; departmentId?: number }) =>
    [...payrollKeys.all, "trend", filter] as const,
} as const;
