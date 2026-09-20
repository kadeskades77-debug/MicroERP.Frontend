import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import {
  getAttendanceCorrectionsPending,
  getAttendanceCorrectionById,
  createAttendanceCorrection,
  approveAttendanceCorrection,
  rejectAttendanceCorrection,
} from "../api/attendanceApi";
import { attendanceKeys } from "../query-keys";
import type {
  CreateAttendanceCorrectionDto,
  RejectAttendanceCorrectionDto,
} from "../types/attendance.types";

export function useAttendanceCorrectionsPending() {
  return useQuery({
    queryKey: attendanceKeys.corrections.pending(),
    queryFn: () => getAttendanceCorrectionsPending(),
  });
}

export function useAttendanceCorrectionById(id: number) {
  return useQuery({
    queryKey: attendanceKeys.corrections.byId(id),
    queryFn: () => getAttendanceCorrectionById(id),
    enabled: id > 0,
  });
}

export function useCreateAttendanceCorrection() {
  return useMutation({
    mutationFn: (request: CreateAttendanceCorrectionDto) =>
      createAttendanceCorrection(request),
  });
}

export function useApproveAttendanceCorrection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => approveAttendanceCorrection(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: attendanceKeys.corrections.all(),
      });
    },
  });
}

export function useRejectAttendanceCorrection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number, request: RejectAttendanceCorrectionDto) =>
      rejectAttendanceCorrection(id, request),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: attendanceKeys.corrections.all(),
      });
    },
  });
}