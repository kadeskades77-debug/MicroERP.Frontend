import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import {
  getAttendancePerformanceMonth,
  getAttendancePerformanceHistory,
  getAttendancePerformanceTop,
  getAttendancePerformanceLowest,
  getAttendancePerformancePaged,
  getAttendancePerformanceDashboard,
  getAttendancePerformanceStatistics,
  getAttendancePerformanceEmployeesSummary,
  getAttendancePerformanceDepartmentsSummary,
  calculateAttendancePerformance,
  calculateAttendancePerformanceAll,
} from "../api/attendanceApi";
import type { AttendancePerformanceFilterDto } from "../types/attendance.types";
import { attendanceKeys } from "../query-keys";

export function useAttendancePerformanceMonth(
  employeeId: number,
  year: number,
  month: number,
) {
  return useQuery({
    queryKey: attendanceKeys.performance.month(employeeId, year, month),
    queryFn: () => getAttendancePerformanceMonth(employeeId, year, month),
    enabled: employeeId > 0 && year > 0 && month > 0,
  });
}

export function useAttendancePerformanceHistory(employeeId: number) {
  return useQuery({
    queryKey: attendanceKeys.performance.history(employeeId),
    queryFn: () => getAttendancePerformanceHistory(employeeId),
    enabled: employeeId > 0,
  });
}

export function useAttendancePerformanceTop(
  year: number,
  month: number,
  top?: number,
) {
  return useQuery({
    queryKey: attendanceKeys.performance.top(year, month, top),
    queryFn: () => getAttendancePerformanceTop(year, month, top),
    enabled: year > 0 && month > 0,
  });
}

export function useAttendancePerformanceLowest(
  year: number,
  month: number,
  top?: number,
) {
  return useQuery({
    queryKey: attendanceKeys.performance.lowest(year, month, top),
    queryFn: () => getAttendancePerformanceLowest(year, month, top),
    enabled: year > 0 && month > 0,
  });
}

export function useAttendancePerformancePaged(
  filter: AttendancePerformanceFilterDto,
  pageNumber: number,
  pageSize: number,
) {
  return useQuery({
    queryKey: attendanceKeys.performance.paged(filter, pageNumber, pageSize),
    queryFn: () => getAttendancePerformancePaged(filter, pageNumber, pageSize),
  });
}

export function useAttendancePerformanceDashboard(
  year: number,
  month: number,
) {
  return useQuery({
    queryKey: attendanceKeys.performance.dashboard(year, month),
    queryFn: () => getAttendancePerformanceDashboard(year, month),
    enabled: year > 0 && month > 0,
  });
}

export function useAttendancePerformanceStatistics(
  year: number,
  month: number,
) {
  return useQuery({
    queryKey: attendanceKeys.performance.statistics(year, month),
    queryFn: () => getAttendancePerformanceStatistics(year, month),
    enabled: year > 0 && month > 0,
  });
}

export function useAttendancePerformanceEmployeesSummary(
  year: number,
  month: number,
) {
  return useQuery({
    queryKey: attendanceKeys.performance.employeesSummary(year, month),
    queryFn: () => getAttendancePerformanceEmployeesSummary(year, month),
    enabled: year > 0 && month > 0,
  });
}

export function useAttendancePerformanceDepartmentsSummary(
  year: number,
  month: number,
) {
  return useQuery({
    queryKey: attendanceKeys.performance.departmentsSummary(year, month),
    queryFn: () => getAttendancePerformanceDepartmentsSummary(year, month),
    enabled: year > 0 && month > 0,
  });
}

export function useCalculateAttendancePerformance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      employeeId,
      year,
      month,
    }: {
      employeeId: number;
      year: number;
      month: number;
    }) => calculateAttendancePerformance(employeeId, year, month),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: attendanceKeys.performance.all(),
      });
    },
  });
}

export function useCalculateAttendancePerformanceAll() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ year, month }: { year: number; month: number }) =>
      calculateAttendancePerformanceAll(year, month),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: attendanceKeys.performance.all(),
      });
    },
  });
}
