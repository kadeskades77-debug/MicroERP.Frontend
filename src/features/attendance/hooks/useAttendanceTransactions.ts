import { useQuery, useMutation } from "@tanstack/react-query";

import {
  getAttendanceTransactions,
  createAttendanceTransaction,
} from "../api/attendanceApi";
import { attendanceKeys } from "../query-keys";
import type { CreateAttendanceTransactionDto } from "../types/attendance.types";

export function useAttendanceTransactions(attendanceRecordId: number) {
  return useQuery({
    queryKey: attendanceKeys.transactions.byAttendance(attendanceRecordId),
    queryFn: () => getAttendanceTransactions(attendanceRecordId),
    enabled: Number.isInteger(attendanceRecordId) && attendanceRecordId > 0,
  });
}

export function useCreateAttendanceTransaction() {
  return useMutation({
    mutationFn: (request: CreateAttendanceTransactionDto) =>
      createAttendanceTransaction(request),
  });
}