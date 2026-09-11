export const attendanceKeys = {
  all: ["attendance"] as const,
  dashboard: (date?: string) =>
    [...attendanceKeys.all, "dashboard", date] as const,
  trend: (from?: string, to?: string) =>
    [...attendanceKeys.all, "trend", from, to] as const,
  departmentDashboard: (date?: string) =>
    [...attendanceKeys.all, "departmentDashboard", date] as const,
  topPerformance: (year: number, month: number, top?: number) =>
    [...attendanceKeys.all, "topPerformance", year, month, top] as const,
  lowPerformance: (year: number, month: number, top?: number) =>
    [...attendanceKeys.all, "lowPerformance", year, month, top] as const,
} as const;
