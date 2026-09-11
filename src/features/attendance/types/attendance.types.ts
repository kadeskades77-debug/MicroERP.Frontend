import type { ApiResult } from "../../../services/api/types";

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
  holiday: number;
  weekend: number;
  partialAttendance: number;
  missingCheckIn: number;
  missingCheckOut: number;
}

export interface DepartmentAttendanceDashboardDto {
  departmentId: number;
  departmentName: string;
  totalEmployees: number;
  expectedEmployees: number;
  presentEmployees: number;
  absentEmployees: number;
  onLeaveEmployees: number;
  weekendEmployees: number;
  holidayEmployees: number;
  partialAttendanceEmployees: number;
  lateEmployees: number;
  earlyLeaveEmployees: number;
  lostTimeEmployees: number;
  totalWorkedMinutes: number;
  totalLateMinutes: number;
  totalLostMinutes: number;
  averageLateMinutes: number;
  averageLostMinutes: number;
  attendanceRate: number;
  absenceRate: number;
}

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

export type AttendanceDashboardResponse =
  ApiResult<AttendanceDashboardDto>;
export type AttendanceTrendResponse =
  ApiResult<AttendanceTrendDto[]>;
export type DepartmentAttendanceDashboardResponse =
  ApiResult<DepartmentAttendanceDashboardDto[]>;
export type TopPerformanceEmployeesResponse =
  ApiResult<TopPerformanceEmployeeDto[]>;
