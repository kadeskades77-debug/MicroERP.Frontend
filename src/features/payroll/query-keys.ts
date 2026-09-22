export const payrollKeys = {
  all: ["payroll"] as const,
  periods: () => [...payrollKeys.all, "periods"] as const,
  summary: (filter: { payrollPeriodId: number; departmentId?: number; status?: number }) =>
    [...payrollKeys.all, "summary", filter] as const,
  statistics: (filter: { payrollPeriodId: number; departmentId?: number }) =>
    [...payrollKeys.all, "statistics", filter] as const,
  trend: (filter: { year: number; departmentId?: number }) =>
    [...payrollKeys.all, "trend", filter] as const,
  validation: (periodId: number) =>
    [...payrollKeys.all, "validation", periodId] as const,
  comparison: (filter: { basePeriodId: number; comparisonPeriodId: number; departmentId?: number }) =>
    [...payrollKeys.all, "comparison", filter] as const,
  employeeHistoryReport: (filter: { employeeId: number; departmentId?: number }) =>
    [...payrollKeys.all, "employeeHistoryReport", filter] as const,
  auditHistory: (filter: { pageNumber: number; pageSize: number }) =>
    [...payrollKeys.all, "auditHistory", filter] as const,
  reconciliation: (filter: { payrollPeriodId: number; departmentId?: number }) =>
    [...payrollKeys.all, "reconciliation", filter] as const,
} as const;
