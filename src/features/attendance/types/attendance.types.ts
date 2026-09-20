import type { ApiResult, PagedResult } from "../../../services/api/types";

// ============================================================
// Enums
// ============================================================

export const AttendanceStatus = {
  Present: 1,
  Absent: 2,
  PartialAttendance: 3,
  MissingCheckIn: 4,
  MissingCheckOut: 5,
  OnLeave: 6,
  Holiday: 7,
  Weekend: 8,
} as const;

export type AttendanceStatus = (typeof AttendanceStatus)[keyof typeof AttendanceStatus];

export const AttendanceCorrectionStatus = {
  Pending: 1,
  Approved: 2,
  Rejected: 3,
} as const;

export type AttendanceCorrectionStatus = (typeof AttendanceCorrectionStatus)[keyof typeof AttendanceCorrectionStatus];

export const ShiftNumber = {
  None: 0,
  First: 1,
  Second: 2,
} as const;

export type ShiftNumber = (typeof ShiftNumber)[keyof typeof ShiftNumber];

export const AttendanceLogType = {
  CheckIn: 1,
  CheckOut: 2,
} as const;

export type AttendanceLogType = (typeof AttendanceLogType)[keyof typeof AttendanceLogType];

export const ConnectionType = {
  Network: 1,
  API: 2,
  FileImport: 3,
} as const;

export type ConnectionType = (typeof ConnectionType)[keyof typeof ConnectionType];

// ============================================================
// DTOs
// ============================================================

export interface AttendanceDto {
  id: number;
  employeeId: number;
  employeeName: string;
  departmentId: number | null;
  departmentName: string | null;
  checkIn: string | null;
  checkOut: string | null;
  workHours: number | null;
  status: number;
  date: string;
  createdAt: string;
  updatedAt: string;
  expectedMinutes: number;
  workedMinutes: number;
  lateMinutes: number;
  earlyLeaveMinutes: number;
  lostTimeMinutes: number;
  notes?: string;
}

export interface CreateAttendanceDto {
  employeeId: number;
  checkIn?: string | null;
  checkOut?: string | null;
  workHours?: number | null;
  status?: number;
  date?: string;
}

export interface UpdateAttendanceDto {
  id: number;
  checkIn?: string | null;
  checkOut?: string | null;
  workHours?: number | null;
  status?: number;
}

export interface AttendanceFilterDto {
  employeeId?: number;
  departmentId?: number;
  status?: number;
  dateFrom?: string;
  dateTo?: string;
}

export interface AttendanceTransactionDto {
  id: number;
  attendanceRecordId: number;
  employeeId: number;
  employeeName: string;
  checkIn: string;
  checkOut: string | null;
  workHours: number;
  transactionType: number;
  transactionDate: string;
  createdAt: string;
}

export interface CreateAttendanceTransactionDto {
  attendanceRecordId: number;
  employeeId: number;
  checkIn: string;
  checkOut?: string | null;
  workHours: number;
  transactionType: number;
}

// ============================================================
// Performance DTOs
// ============================================================

export interface TopPerformanceEmployeeDto {
  employeeId: number;
  employeeName: string;
  departmentName: string;
  attendanceScore: number;
  workingDays: number;
  presentDays: number;
  absentDays: number;
  leaveDays: number;
  annualLeaveDays: number;
  sickLeaveDays: number;
  unpaidLeaveDays: number;
  partialAttendanceDays: number;
  workedMinutes: number;
  expectedMinutes: number;
  totalLateMinutes: number;
  totalLostMinutes: number;
  totalEarlyLeaveMinutes: number;
  earlyLeaveDays: number;
  totalPenaltyPoints: number;
  attendanceRate: number;
  punctualityRate: number;
}

export interface AttendancePerformanceDto {
  id: number;
  employeeId: number;
  employeeName: string;
  year: number;
  month: number;
  attendanceScore: number;
  presentDays: number;
  absentDays: number;
  earlyLeaveDays: number;
  annualLeaveDays: number;
  sickLeaveDays: number;
  unpaidLeaveDays: number;
  partialAttendanceDays: number;
  missingCheckInCount: number;
  missingCheckOutCount: number;
  totalLateMinutes: number;
  totalLostTimeMinutes: number;
  totalEarlyLeaveMinutes: number;
  totalPenaltyPoints: number;
  notes: string | null;
  createdOn: string;
}

export interface AttendancePerformanceDashboardDto {
  totalEmployees: number;
  evaluatedEmployees: number;
  averageScore: number;
  highestScore: number;
  lowestScore: number;
  totalPenaltyPoints: number;
  totalAbsentDays: number;
  totalLateMinutes: number;
  totalLostTimeMinutes: number;
  excellentCount: number;
  goodCount: number;
  averageCount: number;
  weakCount: number;
}

export interface AttendancePerformanceStatisticsDto {
  totalEmployees: number;
  averageScore: number;
  highestScore: number;
  lowestScore: number;
  excellentEmployees: number;
  goodEmployees: number;
  averageEmployees: number;
  weakEmployees: number;
}

export interface DepartmentPerformanceSummaryDto {
  departmentId: number;
  departmentName: string;
  employeesCount: number;
  averageScore: number;
  totalPresentDays: number;
  totalAbsentDays: number;
  totalPartialAttendanceDays: number;
  totalAnnualLeaveDays: number;
  totalSickLeaveDays: number;
  totalUnpaidLeaveDays: number;
  totalLateMinutes: number;
  totalLostTimeMinutes: number;
  totalEarlyLeaveMinutes: number;
  totalEarlyLeaveDays: number;
  totalPenaltyPoints: number;
}

export interface AttendancePerformanceSummaryDto {
  employeeId: number;
  employeeName: string;
  attendanceScore: number;
  presentDays: number;
  absentDays: number;
  partialAttendanceDays: number;
  annualLeaveDays: number;
  sickLeaveDays: number;
  unpaidLeaveDays: number;
  totalLateMinutes: number;
  totalLostTimeMinutes: number;
  totalEarlyLeaveMinutes: number;
  earlyLeaveDays: number;
  totalPenaltyPoints: number;
}

export interface AttendancePerformanceFilterDto {
  employeeId?: number;
  year?: number;
  month?: number;
  minimumScore?: number;
  maximumScore?: number;
}

// ============================================================
// Device DTOs
// ============================================================

export interface AttendanceDeviceDto {
  id: number;
  name: string;
  deviceCode: string;
  ipAddress?: string | null;
  location?: string | null;
  isActiveDevice: boolean;
  connectionType: ConnectionType;
}

export interface CreateAttendanceDeviceDto {
  name: string;
  deviceCode: string;
  ipAddress?: string;
  location?: string;
  connectionType: ConnectionType;
}

export interface UpdateAttendanceDeviceDto {
  name?: string;
  ipAddress?: string;
  location?: string;
  isActiveDevice?: boolean;
  connectionType?: ConnectionType;
}

export interface AttendanceDeviceListFilters {
  search?: string;
  isActive?: boolean;
  connectionType?: ConnectionType;
  pageNumber?: number;
  pageSize?: number;
}

// ============================================================
// Correction DTOs
// ============================================================

export interface AttendanceCorrectionDto {
  id: number;
  employeeId: number;
  employeeName: string;
  date: string;
  oldCheckIn: string | null;
  oldCheckOut: string | null;
  newCheckIn: string | null;
  newCheckOut: string | null;
  oldStatus: number;
  newStatus: number;
  reason: string;
  status: AttendanceCorrectionStatus;
  created: string;
}

export interface CreateAttendanceCorrectionDto {
  employeeId: number;
  date: string;
  oldCheckIn?: string | null;
  oldCheckOut?: string | null;
  newCheckIn?: string | null;
  newCheckOut?: string | null;
  newStatus?: number;
  reason: string;
}

export interface RejectAttendanceCorrectionDto {
  reason: string;
}

// ============================================================
// Policy DTOs
// ============================================================

export interface AttendancePolicyDto {
  id: number;
  name: string;
  workStartHour: string;
  workEndHour: string;
  gracePeriodMinutes: number;
  maxLateMinutes: number;
  deductPerLateMinute: number;
  maxEarlyLeaveMinutes: number;
  deductPerEarlyLeaveMinute: number;
  maxAbsentDays: number;
  absentPenaltyPoints: number;
  overtimeRate: number;
  weekendOvertimeRate: number;
  holidayOvertimeRate: number;
  isActive: boolean;
}

export interface CreateAttendancePolicyDto {
  name: string;
  workStartHour: string;
  workEndHour: string;
  gracePeriodMinutes: number;
  maxLateMinutes: number;
  deductPerLateMinute: number;
  maxEarlyLeaveMinutes: number;
  deductPerEarlyLeaveMinute: number;
  maxAbsentDays: number;
  absentPenaltyPoints: number;
  overtimeRate: number;
  weekendOvertimeRate: number;
  holidayOvertimeRate: number;
}

export interface UpdateAttendancePolicyDto {
  name?: string;
  workStartHour?: string;
  workEndHour?: string;
  gracePeriodMinutes?: number;
  maxLateMinutes?: number;
  deductPerLateMinute?: number;
  maxEarlyLeaveMinutes?: number;
  deductPerEarlyLeaveMinute?: number;
  maxAbsentDays?: number;
  absentPenaltyPoints?: number;
  overtimeRate?: number;
  weekendOvertimeRate?: number;
  holidayOvertimeRate?: number;
  isActive?: boolean;
}

// ============================================================
// Dashboard DTOs (referenced by API)
// ============================================================

export interface AttendanceDashboardDto {
  totalEmployees: number;
  presentEmployees: number;
  absentEmployees: number;
  onLeaveEmployees: number;
  lateEmployees: number;
  partialAttendanceEmployees: number;
  weekendEmployees: number;
  holidayEmployees: number;
  attendanceRate: number;
}

export interface AttendanceTrendDto {
  date: string;
  present: number;
  absent: number;
  onLeave: number;
  late: number;
}

export interface DepartmentAttendanceDashboardDto {
  departmentId: number;
  departmentName: string;
  totalEmployees: number;
  presentEmployees: number;
  absentEmployees: number;
  onLeaveEmployees: number;
  lateEmployees: number;
  partialAttendanceEmployees: number;
  weekendEmployees: number;
  holidayEmployees: number;
  attendanceRate: number;
}

// ============================================================
// Employee-Attendance Device Mapping DTOs
// ============================================================

export interface EmployeeAttendanceDeviceDto {
  id: number;
  employeeId: number;
  employeeName: string;
  attendanceDeviceId: number;
  deviceName: string;
  deviceEmployeeId: string;
}

export interface CreateEmployeeAttendanceDeviceDto {
  employeeId: number;
  attendanceDeviceId: number;
  deviceEmployeeId: string;
}

export interface UpdateEmployeeAttendanceDeviceDto {
  deviceEmployeeId: string;
}

// ============================================================
// Receive Attendance Log DTOs
// ============================================================

export interface CreateReceiveAttendanceLogDto {
  attendanceDeviceId: number;
  deviceEmployeeId: string;
  logTime: string;
  type: AttendanceLogType;
  transactionId?: string;
  rawData?: string;
}

export interface AttendanceLogDto {
  id: number;
  attendanceDeviceId: number;
  deviceEmployeeId: string;
  employeeId: number | null;
  logTime: string;
  type: AttendanceLogType;
  isProcessed: boolean;
}

// Response types
export type AttendanceCorrectionResponse = ApiResult<AttendanceCorrectionDto>;
export type CreateAttendanceCorrectionResponse = ApiResult<AttendanceCorrectionDto>;
export type RejectAttendanceCorrectionResponse = ApiResult<RejectAttendanceCorrectionDto>;

export type AttendanceDashboardResponse = ApiResult<AttendanceDashboardDto>;
export type AttendanceTrendResponse = ApiResult<AttendanceTrendDto[]>;
export type DepartmentAttendanceDashboardResponse = ApiResult<DepartmentAttendanceDashboardDto[]>;
export type TopPerformanceEmployeesResponse = ApiResult<TopPerformanceEmployeeDto[]>;

export type AttendancePerformanceResponse = ApiResult<AttendancePerformanceDto>;
export type AttendancePerformancePagedResponse = ApiResult<PagedResult<AttendancePerformanceDto>>;
export type AttendancePerformanceDashboardResponse = ApiResult<AttendancePerformanceDashboardDto>;
export type AttendancePerformanceStatisticsResponse = ApiResult<AttendancePerformanceStatisticsDto>;
export type DepartmentPerformanceSummaryResponse = ApiResult<DepartmentPerformanceSummaryDto[]>;
export type AttendancePerformanceSummaryResponse = ApiResult<AttendancePerformanceSummaryDto[]>;

export type AttendancePolicyResponse = ApiResult<AttendancePolicyDto>;
export type CreateAttendancePolicyResponse = ApiResult<AttendancePolicyDto>;
export type UpdateAttendancePolicyResponse = ApiResult<AttendancePolicyDto>;

export type AttendanceDevicePagedResponse = ApiResult<PagedResult<AttendanceDeviceDto>>;
export type CreateAttendanceDeviceResponse = ApiResult<AttendanceDeviceDto>;
export type UpdateAttendanceDeviceResponse = ApiResult<AttendanceDeviceDto>;

export type EmployeeAttendanceDeviceResponse = ApiResult<EmployeeAttendanceDeviceDto[]>;
export type CreateEmployeeAttendanceDeviceResponse = ApiResult<EmployeeAttendanceDeviceDto>;
export type UpdateEmployeeAttendanceDeviceResponse = ApiResult<EmployeeAttendanceDeviceDto>;

export type AttendanceTransactionResponse = ApiResult<AttendanceTransactionDto[]>;
export type CreateAttendanceTransactionResponse = ApiResult<AttendanceTransactionDto>;

export type ReceiveAttendanceLogResponse = ApiResult<AttendanceLogDto>;

// ============================================================
// Attendance Report Enums
// ============================================================

export const OvertimeType = {
  Regular: 1,
  Weekend: 2,
  Holiday: 3,
  NightShift: 4,
} as const;

export type OvertimeType = (typeof OvertimeType)[keyof typeof OvertimeType];

export const OvertimeStatus = {
  Pending: 1,
  Approved: 2,
  Rejected: 3,
  Cancelled: 4,
} as const;

export type OvertimeStatus = (typeof OvertimeStatus)[keyof typeof OvertimeStatus];

export const OvertimeSource = {
  Manual: 1,
  System: 2,
  Request: 3,
} as const;

export type OvertimeSource = (typeof OvertimeSource)[keyof typeof OvertimeSource];

// ============================================================
// Attendance Report DTOs (match backend exactly)
// ============================================================

export interface AttendanceReportFilterDto {
  employeeId?: number;
  dateFrom?: string;
  dateTo?: string;
  status?: number;
}

export interface LateAttendanceFilterDto {
  employeeId?: number;
  dateFrom?: string;
  dateTo?: string;
  minimumLateMinutes?: number;
}

export interface AbsentAttendanceFilterDto {
  employeeId?: number;
  dateFrom?: string;
  dateTo?: string;
}

export interface AttendanceReportItemDto {
  employeeId: number;
  employeeName: string;
  departmentName: string | null;
  workScheduleName: string | null;
  date: string;
  status: number;
  expectedMinutes: number;
  workedMinutes: number;
  lateMinutes: number;
  earlyLeaveMinutes: number;
  lostTimeMinutes: number;
  isMissingCheckIn: boolean;
  isMissingCheckOut: boolean;
  transactionsCount: number;
  notes: string | null;
}

export interface LateAttendanceReportItemDto {
  employeeId: number;
  employeeName: string;
  lateDays: number;
  totalLateMinutes: number;
  averageLateMinutes: number;
}

export interface AbsentAttendanceReportItemDto {
  employeeId: number;
  employeeName: string;
  absentDays: number;
  totalDays: number;
  absencePercentage: number;
  penaltyPoints: number;
}

export interface TopLateEmployeeDto {
  employeeId: number;
  employeeName: string;
  departmentName: string;
  lateDays: number;
  totalLateMinutes: number;
  totalLostMinutes: number;
  averageLateMinutes: number;
  averageLostMinutes: number;
}

export interface TopAbsentEmployeeDto {
  employeeId: number;
  employeeName: string;
  departmentName: string;
  absentDays: number;
  penaltyPoints: number;
}

// ============================================================
// Overtime Report DTOs (match backend exactly)
// ============================================================

export interface OvertimeReportFilterDto {
  fromDate?: string;
  toDate?: string;
  employeeId?: number;
  departmentId?: number;
  type?: OvertimeType;
  status?: OvertimeStatus;
  source?: OvertimeSource;
  isPaid?: boolean;
}

export interface OvertimeReportItemDto {
  id: number;
  employeeId: number;
  employeeName: string;
  department: string | null;
  startDateTime: string;
  endDateTime: string;
  totalMinutes: number;
  totalHours: number;
  hourlyRate: number;
  multiplier: number;
  amount: number;
  type: OvertimeType;
  status: OvertimeStatus;
  source: OvertimeSource;
  reason: string | null;
  isPaid: boolean;
}

// ============================================================
// Attendance Report Response Types
// ============================================================

export type AttendanceReportListResponse = ApiResult<AttendanceReportItemDto[]>;
export type AttendanceReportPagedResponse = ApiResult<PagedResult<AttendanceReportItemDto>>;
export type LateAttendanceReportPagedResponse = ApiResult<PagedResult<LateAttendanceReportItemDto>>;
export type AbsentAttendanceReportPagedResponse = ApiResult<PagedResult<AbsentAttendanceReportItemDto>>;
export type TopLateEmployeesResponse = ApiResult<TopLateEmployeeDto[]>;
export type TopAbsentEmployeesResponse = ApiResult<TopAbsentEmployeeDto[]>;

// ============================================================
// Overtime Report Response Types
// ============================================================

export type OvertimeReportResponse = ApiResult<OvertimeReportItemDto[]>;
export type OvertimeEmployeeReportResponse = ApiResult<OvertimeReportItemDto[]>;