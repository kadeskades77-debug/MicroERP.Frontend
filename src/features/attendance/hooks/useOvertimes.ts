import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";

import {
  approveOvertime,
  bulkApproveOvertime,
  cancelOvertime,
  createOvertime,
  createOvertimeApprovalSelection,
  deleteOvertime,
  deleteOvertimeApprovalSelection,
  getOvertime,
  getOvertimeReport,
  rejectOvertime,
  updateOvertime,
} from "../api/attendanceApi";
import { attendanceKeys } from "../query-keys";
import type {
  BulkApproveOvertimeDto,
  CancelEmployeeOvertimeDto,
  CreateManualOvertimeDto,
  CreateOvertimeApprovalSelectionDto,
  OvertimeReportFilterDto,
  OvertimeReportItemDto,
  OvertimeRowDto,
  UpdateOvertimeDto,
} from "../types/attendance.types";
import { OvertimeStatus } from "../types/attendance.types";

export type OvertimeListMode = "all" | "pending" | "unpaid" | "employee";

/**
 * Overtime reads are explicitly invalidated after every mutation
 * (`useOvertimeInvalidation`), so a short freshness window only avoids
 * re-fetching unchanged data when the user remounts a list/detail view.
 */
export const OVERTIME_STALE_TIME = 30_000;

interface OvertimeRowsOptions {
  filter?: OvertimeReportFilterDto;
  employeeId?: number;
  enabled?: boolean;
}

/**
 * Every list mode is served by the single verified query behind
 * `GET /api/OvertimeReports` (policy `HR.Overtime.View` — the same policy the
 * dedicated `/EmployeeOvertimes/pending`, `/unpaid` and `/employee/{id}`
 * endpoints enforce). It exposes all eight filters, stable ordering
 * (`StartDateTime`, then employee name) and the department field those
 * endpoints do not project.
 *
 * Each mode contributes an invariant that the user's filter cannot weaken:
 * it is applied last, so `pending` can never show a non-pending row and
 * `unpaid` can never show a paid or unapproved one.
 */
function buildFilter(
  mode: OvertimeListMode,
  filter: OvertimeReportFilterDto,
  employeeId: number,
): OvertimeReportFilterDto {
  const built: OvertimeReportFilterDto = { ...filter };

  if (mode === "employee") {
    built.employeeId = employeeId;
    return built;
  }

  if (mode === "pending") {
    built.status = OvertimeStatus.Pending;
    return built;
  }

  if (mode === "unpaid") {
    // Mirrors `EmployeeOvertimeQueries.GetUnpaidAsync`:
    // `Status == Approved && !IsPaid`.
    built.status = OvertimeStatus.Approved;
    built.isPaid = false;
    return built;
  }

  return built;
}

function toRow(item: OvertimeReportItemDto): OvertimeRowDto {
  return {
    id: item.id,
    employeeId: item.employeeId,
    employeeName: item.employeeName,
    startDateTime: item.startDateTime,
    endDateTime: item.endDateTime,
    totalMinutes: item.totalMinutes,
    hourlyRate: item.hourlyRate,
    multiplier: item.multiplier,
    amount: item.amount,
    type: item.type,
    status: item.status,
    source: item.source,
    reason: item.reason ?? null,
    isPaid: item.isPaid,
    department: item.department ?? null,
    departmentAr: item.departmentAr ?? null,
    totalHours: item.totalHours,
  };
}

export function useOvertimeRows(
  mode: OvertimeListMode,
  options: OvertimeRowsOptions = {},
) {
  const filter = options.filter ?? {};
  const employeeId = options.employeeId ?? 0;
  const enabled = options.enabled ?? true;

  // Memoized so Select All captures exactly the filter the list used,
  // including each mode's invariant (pending / unpaid / employee scope).
  const effectiveFilter = useMemo(
    () => buildFilter(mode, filter, employeeId),
    [mode, filter, employeeId],
  );

  const queryEnabled = enabled && (mode !== "employee" || employeeId > 0);

  const reportQuery = useQuery({
    queryKey: attendanceKeys.overtimeReports.list(effectiveFilter),
    queryFn: () => getOvertimeReport(effectiveFilter),
    enabled: queryEnabled,
    staleTime: OVERTIME_STALE_TIME,
  });

  const rows = (reportQuery.data?.data?.overtimes ?? []).map(toRow);

  return {
    rows,
    totalCount: reportQuery.data?.data?.recordsCount ?? 0,
    effectiveFilter,
    isLoading: reportQuery.isLoading,
    isError: reportQuery.isError,
    error: reportQuery.error,
    refetch: reportQuery.refetch,
  };
}

export function useOvertime(id: number) {
  return useQuery({
    queryKey: attendanceKeys.overtime.byId(id),
    queryFn: () => getOvertime(id),
    enabled: id > 0,
    staleTime: OVERTIME_STALE_TIME,
  });
}

function useOvertimeInvalidation() {
  const queryClient = useQueryClient();

  return () => {
    void queryClient.invalidateQueries({
      queryKey: attendanceKeys.overtime.all(),
    });
    void queryClient.invalidateQueries({
      queryKey: attendanceKeys.overtimeReports.root(),
    });
  };
}

export function useCreateOvertime() {
  const invalidate = useOvertimeInvalidation();

  return useMutation({
    mutationFn: (dto: CreateManualOvertimeDto) => createOvertime(dto),
    onSuccess: invalidate,
  });
}

export function useUpdateOvertime() {
  const invalidate = useOvertimeInvalidation();

  return useMutation({
    mutationFn: (vars: { id: number; dto: UpdateOvertimeDto }) =>
      updateOvertime(vars.id, vars.dto),
    onSuccess: invalidate,
  });
}

export function useApproveOvertime() {
  const invalidate = useOvertimeInvalidation();

  return useMutation({
    mutationFn: (id: number) => approveOvertime(id),
    onSuccess: invalidate,
  });
}

/**
 * One server round-trip for the whole selection. Reuses the same
 * invalidation as the single-row actions, so list, detail and report caches
 * all refetch after a bulk approval.
 */
export function useBulkApproveOvertime() {
  const invalidate = useOvertimeInvalidation();

  return useMutation({
    mutationFn: (dto: BulkApproveOvertimeDto) => bulkApproveOvertime(dto),
    onSuccess: invalidate,
  });
}

/**
 * Server-authoritative Select All. The response token is the execution
 * handle; the returned IDs are display-only membership.
 */
export function useCreateOvertimeApprovalSelection() {
  return useMutation({
    mutationFn: (dto: CreateOvertimeApprovalSelectionDto) =>
      createOvertimeApprovalSelection(dto),
  });
}

export function useDeleteOvertimeApprovalSelection() {
  return useMutation({
    mutationFn: (token: string) => deleteOvertimeApprovalSelection(token),
  });
}

export function useRejectOvertime() {
  const invalidate = useOvertimeInvalidation();

  return useMutation({
    mutationFn: (vars: { id: number; reason: string }) =>
      rejectOvertime(vars.id, vars.reason),
    onSuccess: invalidate,
  });
}

export function useCancelOvertime() {
  const invalidate = useOvertimeInvalidation();

  return useMutation({
    mutationFn: (vars: { id: number; dto: CancelEmployeeOvertimeDto }) =>
      cancelOvertime(vars.id, vars.dto),
    onSuccess: invalidate,
  });
}

export function useDeleteOvertime() {
  const invalidate = useOvertimeInvalidation();

  return useMutation({
    mutationFn: (id: number) => deleteOvertime(id),
    onSuccess: invalidate,
  });
}
