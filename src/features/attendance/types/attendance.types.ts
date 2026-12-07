import type { ApiResult, PagedApiResult, PagedResult } from "../../../services/api/types";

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

export const AttendanceTransactionType = {
  CheckIn: 1,
  CheckOut: 2,
} as const;

export type AttendanceTransactionType =
  (typeof AttendanceTransactionType)[keyof typeof AttendanceTransactionType];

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
  departmentName: string | null;
  workScheduleName?: string | null;
  checkIn: string | null;
  checkOut: string | null;
  // The API serialises enums as their string names by default; older
  // proxy/payload shapes may still send the numeric value.
  status: string | number;
  date: string;
  createdOn: string;
  expectedMinutes: number;
  workedMinutes: number;
  lateMinutes: number;
  earlyLeaveMinutes: number;
  lostTimeMinutes: number;
  isMissingCheckIn?: boolean;
  isMissingCheckOut?: boolean;
  transactionsCount?: number;
  notes?: string;
}

export interface CreateAttendanceDto {
  employeeId: number;
  date: string;
  status: number;
  firstShiftCheckIn?: string | null;
  firstShiftCheckOut?: string | null;
  secondShiftCheckIn?: string | null;
  secondShiftCheckOut?: string | null;
  notes?: string | null;
}

export interface AttendanceCreateEmployeeLookupDto {
  value: string;
  text: string;
}

export interface AttendanceScheduleLookupDto {
  workScheduleId: number;
  name: string;
  firstShiftStart: string;
  firstShiftEnd: string;
  secondShiftStart: string | null;
  secondShiftEnd: string | null;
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
  pageNumber?: number;
  pageSize?: number;
}

export interface AttendanceTransactionDto {
  id: number;
  employeeId: number;
  employeeName: string;
  date: string;
  transactionTime: string;
  type: string | number;
  shiftNumber: string | number;
  notes?: string | null;
  createdOn: string;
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
  departmentNameEn: string;
  departmentNameAr: string;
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

export interface AttendanceDeviceLookupDto {
  id: number;
  name: string;
  deviceCode: string;
  isActiveDevice: boolean;
}

// ============================================================
// Correction DTOs
// ============================================================

export interface AttendanceCorrectionDto {
  id: number;
  attendanceRecordId: number;
  employeeId: number;
  employeeName: string;
  date: string;
  oldCheckIn: string | null;
  oldCheckOut: string | null;
  newCheckIn: string | null;
  newCheckOut: string | null;
  oldStatus: AttendanceStatus | string | null;
  newStatus: AttendanceStatus | string | null;
  reason: string;
  requestedByUserId: string | null;
  status: AttendanceCorrectionStatus | string;
  createdOn: string;
}

export interface CreateAttendanceCorrectionDto {
  attendanceRecordId: number;
  newCheckIn?: string | null;
  newCheckOut?: string | null;
  shiftNumber: number;
  newStatus?: number | null;
  reason: string;
}

export interface RejectAttendanceCorrectionDto {
  correctionId: number;
  rejectionReason: string;
}

// ============================================================
// Policy DTOs
// ============================================================

export interface AttendancePolicyDto {
  id: number;
  name: string;
  absentPenaltyPoints: number;
  partialAttendancePenaltyPoints: number;
  unpaidLeavePenaltyPoints: number;
  monthlyAnnualLeaveLimit: number;
  annualLeavePenaltyPoints: number;
  monthlySickLeaveLimit: number;
  sickLeavePenaltyPoints: number;
  missingCheckInPenaltyPoints: number;
  missingCheckOutPenaltyPoints: number;
  lateGraceMinutes: number;
  lateMinutesPerPenaltyPoint: number;
  lostTimeGraceMinutes: number;
  lostMinutesPerPenaltyPoint: number;
  monthlyEarlyLeaveLimit: number;
  earlyLeavePenaltyPoints: number;
  minimumWorkMinutes: number;
  minimumPerformanceScore: number;
  maximumPerformanceScore: number;
  isDefault: boolean;
}

export interface CreateAttendancePolicyDto {
  name: string;
  absentPenaltyPoints: number;
  partialAttendancePenaltyPoints: number;
  unpaidLeavePenaltyPoints: number;
  monthlyAnnualLeaveLimit: number;
  annualLeavePenaltyPoints: number;
  monthlySickLeaveLimit: number;
  sickLeavePenaltyPoints: number;
  missingCheckInPenaltyPoints: number;
  missingCheckOutPenaltyPoints: number;
  lateGraceMinutes: number;
  lateMinutesPerPenaltyPoint: number;
  lostTimeGraceMinutes: number;
  lostMinutesPerPenaltyPoint: number;
  monthlyEarlyLeaveLimit: number;
  earlyLeavePenaltyPoints: number;
  minimumWorkMinutes: number;
  minimumPerformanceScore: number;
  maximumPerformanceScore: number;
  isDefault: boolean;
}

export interface UpdateAttendancePolicyDto {
  name?: string;
  absentPenaltyPoints?: number;
  partialAttendancePenaltyPoints?: number;
  unpaidLeavePenaltyPoints?: number;
  monthlyAnnualLeaveLimit?: number;
  annualLeavePenaltyPoints?: number;
  monthlySickLeaveLimit?: number;
  sickLeavePenaltyPoints?: number;
  missingCheckInPenaltyPoints?: number;
  missingCheckOutPenaltyPoints?: number;
  lateGraceMinutes?: number;
  lateMinutesPerPenaltyPoint?: number;
  lostTimeGraceMinutes?: number;
  lostMinutesPerPenaltyPoint?: number;
  monthlyEarlyLeaveLimit?: number;
  earlyLeavePenaltyPoints?: number;
  minimumWorkMinutes?: number;
  minimumPerformanceScore?: number;
  maximumPerformanceScore?: number;
  isDefault?: boolean;
}

// ============================================================
// Dashboard DTOs (referenced by API)
// ============================================================

export interface AttendanceDashboardDto {
  totalEmployees: number;
  expectedEmployees: number;
  presentEmployees: number;
  absentEmployees: number;
  onLeaveEmployees: number;
  holidayEmployees: number;
  weekendEmployees: number;
  partialAttendanceEmployees: number;
  lateEmployees: number;
  earlyLeaveEmployees: number;
  lostTimeEmployees: number;
  missingCheckInEmployees: number;
  missingCheckOutEmployees: number;
  totalWorkedMinutes: number;
  totalExpectedMinutes: number;
  totalLateMinutes: number;
  totalLostMinutes: number;
  averageLateMinutes: number;
  averageLostMinutes: number;
  attendanceRate: number;
  absenceRate: number;
}

export interface AttendanceTrendDto {
  date: string;
  present: number;
  absent: number;
  onLeave: number;
}

export interface DepartmentAttendanceDashboardDto {
  departmentId: number;
  departmentName: string;
  departmentNameAr: string;
  departmentNameEn: string;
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

export interface AttendanceSummaryDto {
  employeeId: number;
  employeeName: string;
  year: number;
  month: number;
  totalDays: number;
  presentDays: number;
  absentDays: number;
  leaveDays: number;
  weekendDays: number;
  expectedMinutes: number;
  workedMinutes: number;
  lateMinutes: number;
  earlyLeaveMinutes: number;
  lostTimeMinutes: number;
  workingDays: number;
  attendancePercentage: number;
  absencePercentage: number;
  punctualityPercentage: number;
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
export type RejectAttendanceCorrectionResponse = ApiResult<boolean>;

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
  Normal: "Normal",
  Weekend: "Weekend",
  Holiday: "Holiday",
} as const;

export type OvertimeType = (typeof OvertimeType)[keyof typeof OvertimeType];

export const OvertimeStatus = {
  Pending: "Pending",
  Approved: "Approved",
  Rejected: "Rejected",
  Cancelled: "Cancelled",
} as const;

export type OvertimeStatus = (typeof OvertimeStatus)[keyof typeof OvertimeStatus];

export const OvertimeSource = {
  Attendance: "Attendance",
  Manual: "Manual",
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
  status: string | number;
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
  departmentAr: string | null;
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

// Backend OvertimeReportUnifiedDto returned by GET api/OvertimeReports
export interface OvertimeReportUnifiedDto {
  recordsCount: number;
  employeesCount: number;
  totalMinutes: number;
  totalHours: number;
  totalAmount: number;
  paidAmount: number;
  unpaidAmount: number;
  overtimes: OvertimeReportItemDto[];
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

export type OvertimeReportResponse = ApiResult<OvertimeReportUnifiedDto>;
export type OvertimeEmployeeReportResponse = ApiResult<OvertimeReportItemDto[]>;

// ============================================================
// Overtime Operation DTOs (backend: api/EmployeeOvertimes)
// ============================================================

export interface EmployeeOvertimeDto {
  id: number;
  employeeId: number;
  employeeName: string;
  startDateTime: string;
  endDateTime: string;
  totalMinutes: number;
  hourlyRate: number;
  multiplier: number;
  amount: number;
  type: OvertimeType;
  status: OvertimeStatus;
  source: OvertimeSource;
  reason: string | null;
  isPaid: boolean;
}

export interface CreateManualOvertimeDto {
  employeeId: number;
  startDateTime: string;
  endDateTime: string;
  type: OvertimeType;
  reason?: string;
}

export interface UpdateOvertimeDto {
  startDateTime?: string;
  endDateTime?: string;
  hourlyRate?: number;
  multiplier?: number;
  amount?: number;
  type?: OvertimeType;
  reason?: string;
}

export interface CancelEmployeeOvertimeDto {
  reason?: string;
}

/**
 * Mirrors backend `BulkApproveOvertimeDto`. The server re-validates every id
 * (existence + `Status == Pending`) inside one transaction, so the ids are
 * only the user's selection, never a trust boundary.
 *
 * Snapshot mode sends `selectionToken` plus the IDs the user unchecked.
 * The server resolves the persisted snapshot and ignores client IDs.
 */
export interface BulkApproveOvertimeDto {
  ids?: number[];
  selectionToken?: string;
  excludedIds?: number[];
}

export interface CreateOvertimeApprovalSelectionDto {
  filter: OvertimeReportFilterDto;
}

export interface OvertimeApprovalSelectionDto {
  token: string;
  eligibleCount: number;
  expiresAtUtc: string;
  ids: number[];
}

export interface BulkApproveOvertimeItemResultDto {
  id: number;
  employeeName: string;
  reason: string;
}

export interface BulkApproveOvertimeResultDto {
  totalRequested: number;
  approvedCount: number;
  skippedCount: number;
  approved: BulkApproveOvertimeItemResultDto[];
  skipped: BulkApproveOvertimeItemResultDto[];
}

/**
 * Row shape shared by `api/EmployeeOvertimes` (no department/hours) and
 * `api/OvertimeReports` (which adds them), so one table can render both.
 * `departmentAr` mirrors the backend's paired `NameEn`/`NameAr` convention;
 * the UI picks the pair with `getLocalizedName`-style language selection.
 */
export interface OvertimeRowDto {
  id: number;
  employeeId: number;
  employeeName: string;
  department: string | null;
  departmentAr: string | null;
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

export type OvertimeResponse = ApiResult<EmployeeOvertimeDto>;
export type OvertimeListResponse = PagedApiResult<EmployeeOvertimeDto[]>;
export type OvertimeActionResponse = ApiResult<null>;
export type BulkApproveOvertimeResponse =
  ApiResult<BulkApproveOvertimeResultDto>;

export type OvertimeApprovalSelectionResponse =
  ApiResult<OvertimeApprovalSelectionDto>;