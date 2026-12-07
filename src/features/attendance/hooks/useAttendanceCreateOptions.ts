import { useQuery } from "@tanstack/react-query";

import {
  getAttendanceCreateEmployeeLookup,
  getAttendanceCreateEmployeeSchedule,
} from "../api/attendanceApi";
import { attendanceKeys } from "../query-keys";

/**
 * Employee options for the create form. Served by the attendance module
 * under HR.Attendance.Create so the page no longer needs HR.Employee.View.
 */
export function useAttendanceCreateEmployeeLookup(enabled = true) {
  return useQuery({
    queryKey: attendanceKeys.createOptions.employees(),
    queryFn: getAttendanceCreateEmployeeLookup,
    enabled,
  });
}

/**
 * Selected employee's schedule, served under HR.Attendance.Create so the
 * page no longer needs HR.WorkSchedule.View.
 */
export function useAttendanceCreateEmployeeSchedule(
  employeeId: number,
  enabled = true,
) {
  return useQuery({
    queryKey: attendanceKeys.createOptions.employeeSchedule(employeeId),
    queryFn: () => getAttendanceCreateEmployeeSchedule(employeeId),
    enabled: enabled && Number.isInteger(employeeId) && employeeId > 0,
  });
}
