import { useQuery } from "@tanstack/react-query";

import {
  getAttendanceReportPaged,
  getLateReportPaged,
  getAbsentReportPaged,
  getTopLateEmployees,
  getTopAbsentEmployees,
} from "../api/attendanceApi";
import { attendanceKeys } from "../query-keys";
import type {
  AttendanceReportFilterDto,
  LateAttendanceFilterDto,
  AbsentAttendanceFilterDto,
} from "../types/attendance.types";

export function useAttendanceReportPaged(
  filter: AttendanceReportFilterDto,
  pageNumber: number,
  pageSize: number,
  sortBy?: string,
  descending?: boolean,
) {
  return useQuery({
    queryKey: attendanceKeys.reports.generalPaged(
      filter,
      pageNumber,
      pageSize,
      sortBy,
      descending,
    ),
    queryFn: () => getAttendanceReportPaged(filter, pageNumber, pageSize, sortBy, descending),
  });
}

export function useLateReportPaged(
  filter: LateAttendanceFilterDto,
  pageNumber: number,
  pageSize: number,
  sortBy?: string,
  descending?: boolean,
) {
  return useQuery({
    queryKey: attendanceKeys.reports.latePaged(
      filter,
      pageNumber,
      pageSize,
      sortBy,
      descending,
    ),
    queryFn: () => getLateReportPaged(filter, pageNumber, pageSize, sortBy, descending),
  });
}

export function useAbsentReportPaged(
  filter: AbsentAttendanceFilterDto,
  pageNumber: number,
  pageSize: number,
  sortBy?: string,
  descending?: boolean,
) {
  return useQuery({
    queryKey: attendanceKeys.reports.absentPaged(
      filter,
      pageNumber,
      pageSize,
      sortBy,
      descending,
    ),
    queryFn: () => getAbsentReportPaged(filter, pageNumber, pageSize, sortBy, descending),
  });
}

export function useTopLateEmployees(
  from?: string,
  to?: string,
  top?: number,
) {
  return useQuery({
    queryKey: attendanceKeys.reports.topLate(from, to, top),
    queryFn: () => getTopLateEmployees(from, to, top),
  });
}

export function useTopAbsentEmployees(
  from?: string,
  to?: string,
  top?: number,
) {
  return useQuery({
    queryKey: attendanceKeys.reports.topAbsent(from, to, top),
    queryFn: () => getTopAbsentEmployees(from, to, top),
  });
}
