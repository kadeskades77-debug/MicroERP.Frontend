import type { AttendancePerformanceFilterDto, AttendanceDeviceListFilters, AttendanceFilterDto, AttendanceReportFilterDto, LateAttendanceFilterDto, AbsentAttendanceFilterDto, OvertimeReportFilterDto } from "./types/attendance.types";
import type { MyAttendanceFilterDto } from "./types/myAttendance.types";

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
  createOptions: {
    employees: () =>
      [...attendanceKeys.all, "createOptions", "employees"] as const,
    employeeSchedule: (employeeId: number) =>
      [
        ...attendanceKeys.all,
        "createOptions",
        "employeeSchedule",
        employeeId,
      ] as const,
  },
  my: {
    all: () => [...attendanceKeys.all, "my"] as const,
    list: (filter: MyAttendanceFilterDto) =>
      [...attendanceKeys.my.all(), "list", filter] as const,
    monthlySummary: (year: number, month: number) =>
      [...attendanceKeys.my.all(), "monthlySummary", year, month] as const,
    performance: (year: number, month: number) =>
      [...attendanceKeys.my.all(), "performance", year, month] as const,
    performanceHistory: () =>
      [...attendanceKeys.my.all(), "performanceHistory"] as const,
  },
  performance: {
    all: () => [...attendanceKeys.all, "performance"] as const,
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
    all: () => [...attendanceKeys.all, "corrections"] as const,
    pending: () => [...attendanceKeys.all, "corrections", "pending"] as const,
    byId: (id: number) => [...attendanceKeys.all, "corrections", "byId", id] as const,
  },
  devices: {
    all: () => [...attendanceKeys.all, "devices"] as const,
    list: (filters?: AttendanceDeviceListFilters) =>
      [...attendanceKeys.all, "devices", "list", filters] as const,
    byId: (id: number) => [...attendanceKeys.all, "devices", "byId", id] as const,
    lookup: () => [...attendanceKeys.all, "devices", "lookup"] as const,
  },
  employeeAttendanceDevices: {
    all: () => [...attendanceKeys.all, "employeeAttendanceDevices"] as const,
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
    all: () => [...attendanceKeys.all, "transactions"] as const,
    byAttendance: (attendanceRecordId: number) =>
      [...attendanceKeys.all, "transactions", "byAttendance", attendanceRecordId] as const,
  },
  exports: {
    all: () => [...attendanceKeys.all, "exports"] as const,
    daily: () => [...attendanceKeys.all, "exports", "daily"] as const,
    attendance: () => [...attendanceKeys.all, "exports", "attendance"] as const,
    performance: () => [...attendanceKeys.all, "exports", "performance"] as const,
    employeePerformance: () =>
      [...attendanceKeys.all, "exports", "employeePerformance"] as const,
    employee: () => [...attendanceKeys.all, "exports", "employee"] as const,
  },
  reports: {
    generalPaged: (
      filter: AttendanceReportFilterDto,
      pageNumber: number,
      pageSize: number,
      sortBy?: string,
      descending?: boolean,
    ) =>
      [
        ...attendanceKeys.all,
        "reports",
        "generalPaged",
        filter,
        pageNumber,
        pageSize,
        sortBy,
        descending,
      ] as const,
    latePaged: (
      filter: LateAttendanceFilterDto,
      pageNumber: number,
      pageSize: number,
      sortBy?: string,
      descending?: boolean,
    ) =>
      [
        ...attendanceKeys.all,
        "reports",
        "latePaged",
        filter,
        pageNumber,
        pageSize,
        sortBy,
        descending,
      ] as const,
    absentPaged: (
      filter: AbsentAttendanceFilterDto,
      pageNumber: number,
      pageSize: number,
      sortBy?: string,
      descending?: boolean,
    ) =>
      [
        ...attendanceKeys.all,
        "reports",
        "absentPaged",
        filter,
        pageNumber,
        pageSize,
        sortBy,
        descending,
      ] as const,
    topLate: (from?: string, to?: string, top?: number) =>
      [...attendanceKeys.all, "reports", "topLate", from, to, top] as const,
    topAbsent: (from?: string, to?: string, top?: number) =>
      [...attendanceKeys.all, "reports", "topAbsent", from, to, top] as const,
  },
  overtime: {
    all: () => [...attendanceKeys.all, "overtime"] as const,
    list: () => [...attendanceKeys.overtime.all(), "list"] as const,
    byId: (id: number) => [...attendanceKeys.overtime.all(), "byId", id] as const,
    employee: (employeeId: number) =>
      [...attendanceKeys.overtime.all(), "employee", employeeId] as const,
    pending: () => [...attendanceKeys.overtime.all(), "pending"] as const,
    unpaid: () => [...attendanceKeys.overtime.all(), "unpaid"] as const,
  },
  overtimeReports: {
    root: () => [...attendanceKeys.all, "overtimeReports"] as const,
    list: (filter: OvertimeReportFilterDto) =>
      [...attendanceKeys.overtimeReports.root(), "list", filter] as const,
  },
} as const;