import { useQuery } from "@tanstack/react-query";

import {
  getAttendanceQueriesAll,
  getAttendanceQueryById,
  getAttendanceQueryByEmployee,
  getAttendanceDailyQuery,
  getAttendanceMonthlySummary,
} from "../api/attendanceApi";
import { attendanceKeys } from "../query-keys";

export function useAttendanceQueriesAll() {
  return useQuery({
    queryKey: attendanceKeys.queries.all(),
    queryFn: () => getAttendanceQueriesAll(),
  });
}

export function useAttendanceQueryById(id: number) {
  return useQuery({
    queryKey: attendanceKeys.queries.byId(id),
    queryFn: () => getAttendanceQueryById(id),
    enabled: id > 0,
  });
}

export function useAttendanceQueryByEmployee(employeeId: number) {
  return useQuery({
    queryKey: attendanceKeys.queries.byEmployee(employeeId),
    queryFn: () => getAttendanceQueryByEmployee(employeeId),
    enabled: employeeId > 0,
  });
}

export function useAttendanceDailyQuery(date?: string) {
  return useQuery({
    queryKey: attendanceKeys.queries.daily(date),
    queryFn: () => getAttendanceDailyQuery(date),
  });
}

export function useAttendanceMonthlySummary(date?: string) {
  return useQuery({
    queryKey: attendanceKeys.queries.monthlySummary(date),
    queryFn: () => getAttendanceMonthlySummary(date),
  });
}