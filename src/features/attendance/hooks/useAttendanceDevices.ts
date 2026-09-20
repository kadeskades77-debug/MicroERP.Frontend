import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import {
  getAttendanceDevices,
  getAttendanceDeviceById,
  createAttendanceDevice,
  updateAttendanceDevice,
  deleteAttendanceDevice,
  activateAttendanceDevice,
  deactivateAttendanceDevice,
  receiveAttendanceLogs,
} from "../api/attendanceApi";
import { attendanceKeys } from "../query-keys";
import type { AttendanceDeviceListFilters, CreateReceiveAttendanceLogDto } from "../types/attendance.types";

export function useAttendanceDevices(filters?: AttendanceDeviceListFilters) {
  return useQuery({
    queryKey: attendanceKeys.devices.list(filters),
    queryFn: () => getAttendanceDevices(filters),
  });
}

export function useAttendanceDevice(id: number) {
  return useQuery({
    queryKey: attendanceKeys.devices.byId(id),
    queryFn: () => getAttendanceDeviceById(id),
    enabled: id > 0,
  });
}

export function useCreateAttendanceDevice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: Parameters<typeof createAttendanceDevice>[0]) =>
      createAttendanceDevice(request),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: attendanceKeys.devices.all(),
      });
    },
  });
}

export function useUpdateAttendanceDevice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: Parameters<typeof updateAttendanceDevice>[1];
    }) => updateAttendanceDevice(id, data),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: attendanceKeys.devices.byId(variables.id),
      });
      void queryClient.invalidateQueries({
        queryKey: attendanceKeys.devices.all(),
      });
    },
  });
}

export function useDeleteAttendanceDevice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteAttendanceDevice(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: attendanceKeys.devices.all(),
      });
    },
  });
}

export function useActivateAttendanceDevice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => activateAttendanceDevice(id),
    onSuccess: (_data, id) => {
      void queryClient.invalidateQueries({
        queryKey: attendanceKeys.devices.byId(id),
      });
      void queryClient.invalidateQueries({
        queryKey: attendanceKeys.devices.all(),
      });
    },
  });
}

export function useDeactivateAttendanceDevice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deactivateAttendanceDevice(id),
    onSuccess: (_data, id) => {
      void queryClient.invalidateQueries({
        queryKey: attendanceKeys.devices.byId(id),
      });
      void queryClient.invalidateQueries({
        queryKey: attendanceKeys.devices.all(),
      });
    },
  });
}

export function useReceiveAttendanceLog() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreateReceiveAttendanceLogDto) =>
      receiveAttendanceLogs(request),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: attendanceKeys.transactions.all(),
      });
    },
  });
}
