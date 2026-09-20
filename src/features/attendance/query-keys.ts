import type { AttendancePerformanceFilterDto, AttendanceDeviceListFilters, AttendanceFilterDto, AttendanceReportFilterDto, LateAttendanceFilterDto, AbsentAttendanceFilterDto, OvertimeReportFilterDto } from "./types/attendance.types";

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
  list: (filters?: AttendanceFilterDto) =>
    [...attendanceKeys.all, "list", filters] as const,
  detail: (id: number) => [...attendanceKeys.all, "detail", id] as const,
  queries: {
    all: () => [...attendanceKeys.all, "queries", "all"] as const,
    byId: (id: number) => [...attendanceKeys.all, "queries", "byId", id] as const,
    byEmployee: (employeeId: number) =>
      [...attendanceKeys.all, "queries", "byEmployee", employeeId] as const,
    daily: (date?: string) =>
      [...attendanceKeys.all, "queries", "daily", date] as const,
    monthlySummary: (date?: string) =>
      [...attendanceKeys.all, "queries", "monthlySummary", date] as const,
    dashboard: (date?: string) =>
      [...attendanceKeys.all, "queries", "dashboard", date] as const,
    trend: (from?: string, to?: string) =>
      [...attendanceKeys.all, "queries", "trend", from, to] as const,
    departmentDashboard: (date?: string) =>
      [...attendanceKeys.all, "queries", "departmentDashboard", date] as const,
    topPerformance: (year: number, month: number, top?: number) =>
      [...attendanceKeys.all, "queries", "topPerformance", year, month, top] as const,
    lowPerformance: (year: number, month: number, top?: number) =>
      [...attendanceKeys.all, "queries", "lowPerformance", year, month, top] as const,
  },
  performance: {
    all: () => [...attendanceKeys.all, "performance", "all"] as const,
    month: (employeeId: number, year: number, month: number) =>
      [...attendanceKeys.all, "performance", "month", employeeId, year, month] as const,
    history: (employeeId: number) =>
      [...attendanceKeys.all, "performance", "history", employeeId] as const,
    top: (year: number, month: number, top?: number) =>
      [...attendanceKeys.all, "performance", "top", year, month, top] as const,
    lowest: (year: number, month: number, top?: number) =>
      [...attendanceKeys.all, "performance", "lowest", year, month, top] as const,
    paged: (filter: AttendancePerformanceFilterDto, pageNumber: number, pageSize: number) =>
      [...attendanceKeys.all, "performance", "paged", filter, pageNumber, pageSize] as const,
    dashboard: (year: number, month: number) =>
      [...attendanceKeys.all, "performance", "dashboard", year, month] as const,
    statistics: (year: number, month: number) =>
      [...attendanceKeys.all, "performance", "statistics", year, month] as const,
    employeesSummary: (year: number, month: number) =>
      [...attendanceKeys.all, "performance", "employeesSummary", year, month] as const,
    departmentsSummary: (year: number, month: number) =>
      [...attendanceKeys.all, "performance", "departmentsSummary", year, month] as const,
  },
  corrections: {
    all: () => [...attendanceKeys.all, "corrections", "all"] as const,
    pending: () => [...attendanceKeys.all, "corrections", "pending"] as const,
    byId: (id: number) => [...attendanceKeys.all, "corrections", "byId", id] as const,
  },
  devices: {
    all: () => [...attendanceKeys.all, "devices", "all"] as const,
    list: (filters?: AttendanceDeviceListFilters) =>
      [...attendanceKeys.all, "devices", "list", filters] as const,
    byId: (id: number) => [...attendanceKeys.all, "devices", "byId", id] as const,
    lookup: () => [...attendanceKeys.all, "devices", "lookup"] as const,
  },
  employeeAttendanceDevices: {
    all: () => [...attendanceKeys.all, "employeeAttendanceDevices", "all"] as const,
    byDevice: (deviceId: number) =>
      [...attendanceKeys.all, "employeeAttendanceDevices", "byDevice", deviceId] as const,
    byEmployee: (employeeId: number) =>
      [...attendanceKeys.all, "employeeAttendanceDevices", "byEmployee", employeeId] as const,
  },
  policies: {
    all: () => [...attendanceKeys.all, "policies", "all"] as const,
    detail: (id: number) => [...attendanceKeys.all, "policies", "detail", id] as const,
  },
  transactions: {
    all: () => [...attendanceKeys.all, "transactions", "all"] as const,
    byAttendance: (attendanceRecordId: number) =>
      [...attendanceKeys.all, "transactions", "byAttendance", attendanceRecordId] as const,
  },
  exports: {
    all: () => [...attendanceKeys.all, "exports", "all"] as const,
    daily: () => [...attendanceKeys.all, "exports", "daily"] as const,
    attendance: () => [...attendanceKeys.all, "exports", "attendance"] as const,
    performance: () => [...attendanceKeys.all, "exports", "performance"] as const,
    employeePerformance: () =>
      [...attendanceKeys.all, "exports", "employeePerformance"] as const,
    employee: () => [...attendanceKeys.all, "exports", "employee"] as const,
  },
  reports: {
    generalPaged: (filter: AttendanceReportFilterDto, pageNumber: number, pageSize: number) =>
      [...attendanceKeys.all, "reports", "generalPaged", filter, pageNumber, pageSize] as const,
    latePaged: (filter: LateAttendanceFilterDto, pageNumber: number, pageSize: number) =>
      [...attendanceKeys.all, "reports", "latePaged", filter, pageNumber, pageSize] as const,
    absentPaged: (filter: AbsentAttendanceFilterDto, pageNumber: number, pageSize: number) =>
      [...attendanceKeys.all, "reports", "absentPaged", filter, pageNumber, pageSize] as const,
    topLate: (from?: string, to?: string, top?: number) =>
      [...attendanceKeys.all, "reports", "topLate", from, to, top] as const,
    topAbsent: (from?: string, to?: string, top?: number) =>
      [...attendanceKeys.all, "reports", "topAbsent", from, to, top] as const,
  },
  overtimeReports: {
    list: (filter: OvertimeReportFilterDto) =>
      [...attendanceKeys.all, "overtimeReports", "list", filter] as const,
  },
} as const;