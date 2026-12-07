import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import {
  getAttendanceCorrectionsPending,
  createAttendanceCorrection,
  approveAttendanceCorrection,
  rejectAttendanceCorrection,
} from "../api/attendanceApi";
import { attendanceKeys } from "../query-keys";
import type { CreateAttendanceCorrectionDto } from "../types/attendance.types";

export function useAttendanceCorrectionsPending() {
  return useQuery({
    queryKey: attendanceKeys.corrections.pending(),
    queryFn: () => getAttendanceCorrectionsPending(),
  });
}

export function useCreateAttendanceCorrection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: CreateAttendanceCorrectionDto) =>
      createAttendanceCorrection(request),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: attendanceKeys.corrections.all(),
      });
    },
  });
}

export function useApproveAttendanceCorrection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => approveAttendanceCorrection(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: attendanceKeys.all,
      });
    },
  });
}

export function useRejectAttendanceCorrection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: { correctionId: number; rejectionReason: string }) =>
      rejectAttendanceCorrection(vars.correctionId, {
        correctionId: vars.correctionId,
        rejectionReason: vars.rejectionReason,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: attendanceKeys.all,
      });
    },
  });
}