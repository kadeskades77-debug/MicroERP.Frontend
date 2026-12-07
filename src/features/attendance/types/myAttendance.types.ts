import type { ApiResult } from "../../../services/api/types";

export interface MyAttendanceFilterDto {
  dateFrom?: string;
  dateTo?: string;
  status?: number;
}

export interface MyAttendanceDto {
  id: number;
  employeeId: number;
  employeeName: string;
  departmentName: string | null;
  workScheduleName: string | null;
  date: string;
  checkIn: string | null;
  checkOut: string | null;
  expectedMinutes: number;
  workedMinutes: number;
  lateMinutes: number;
  earlyLeaveMinutes: number;
  lostTimeMinutes: number;
  isMissingCheckIn: boolean;
  isMissingCheckOut: boolean;
  status: number;
  transactionsCount: number;
  notes: string | null;
  createdOn: string;
}

export type MyAttendanceListResponse = ApiResult<MyAttendanceDto[]>;
