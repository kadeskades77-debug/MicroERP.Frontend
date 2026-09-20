import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import {
  getAttendancePolicy,
  getAttendancePolicyById,
  createAttendancePolicy,
  updateAttendancePolicy,
  deleteAttendancePolicy,
} from "../api/attendanceApi";
import { attendanceKeys } from "../query-keys";
import type {
  CreateAttendancePolicyDto,
  UpdateAttendancePolicyDto,
} from "../types/attendance.types";

export function useAttendancePolicies() {
  return useQuery({
    queryKey: attendanceKeys.policies.all(),
    queryFn: () => getAttendancePolicy(),
  });
}

export function useAttendancePolicy(id: number) {
  return useQuery({
    queryKey: attendanceKeys.policies.detail(id),
    queryFn: () => getAttendancePolicyById(id),
    enabled: id > 0,
  });
}

export function useCreateAttendancePolicy() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: CreateAttendancePolicyDto) =>
      createAttendancePolicy(request),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: attendanceKeys.policies.all(),
      });
    },
  });
}

export function useUpdateAttendancePolicy() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      request,
    }: {
      id: number;
      request: UpdateAttendancePolicyDto;
    }) => updateAttendancePolicy(id, request),
    onSuccess: (_result, variables) => {
      void queryClient.invalidateQueries({
        queryKey: attendanceKeys.policies.all(),
      });
      void queryClient.invalidateQueries({
        queryKey: attendanceKeys.policies.detail(variables.id),
      });
    },
  });
}

export function useDeleteAttendancePolicy() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteAttendancePolicy(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: attendanceKeys.policies.all(),
      });
    },
  });
}
