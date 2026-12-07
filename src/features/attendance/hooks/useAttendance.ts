import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { createAttendance, getAttendanceQueryById } from "../api/attendanceApi";
import { attendanceKeys } from "../query-keys";
import type { CreateAttendanceDto } from "../types/attendance.types";

export function useAttendance(id: number) {
  return useQuery({
    queryKey: attendanceKeys.detail(id),
    queryFn: () => getAttendanceQueryById(id),
    enabled: Number.isInteger(id) && id > 0,
  });
}

export function useCreateAttendance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreateAttendanceDto) => createAttendance(request),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: attendanceKeys.all,
      });
    },
  });
}
