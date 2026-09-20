import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import {
  getEmployeesByDevice,
  getDevicesByEmployee,
  createEmployeeAttendanceDevice,
  updateEmployeeAttendanceDevice,
  deleteEmployeeAttendanceDevice,
  getAttendanceDeviceLookup,
} from "../api/attendanceApi";
import { attendanceKeys } from "../query-keys";

export function useAttendanceDeviceLookup() {
  return useQuery({
    queryKey: attendanceKeys.devices.lookup(),
    queryFn: getAttendanceDeviceLookup,
  });
}

export function useEmployeesByDevice(deviceId: number) {
  return useQuery({
    queryKey: attendanceKeys.employeeAttendanceDevices.byDevice(deviceId),
    queryFn: () => getEmployeesByDevice(deviceId),
    enabled: deviceId > 0,
  });
}

export function useDevicesByEmployee(employeeId: number) {
  return useQuery({
    queryKey: attendanceKeys.employeeAttendanceDevices.byEmployee(employeeId),
    queryFn: () => getDevicesByEmployee(employeeId),
    enabled: employeeId > 0,
  });
}

export function useCreateEmployeeAttendanceDevice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createEmployeeAttendanceDevice,
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: attendanceKeys.employeeAttendanceDevices.byDevice(
          variables.attendanceDeviceId,
        ),
      });
      void queryClient.invalidateQueries({
        queryKey: attendanceKeys.employeeAttendanceDevices.byEmployee(
          variables.employeeId,
        ),
      });
    },
  });
}

export function useUpdateEmployeeAttendanceDevice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: Parameters<typeof updateEmployeeAttendanceDevice>[1];
    }) => updateEmployeeAttendanceDevice(id, data),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: attendanceKeys.employeeAttendanceDevices.all(),
      });
    },
  });
}

export function useDeleteEmployeeAttendanceDevice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteEmployeeAttendanceDevice,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: attendanceKeys.employeeAttendanceDevices.all(),
      });
    },
  });
}
