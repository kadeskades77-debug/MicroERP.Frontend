import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type {
  AttendanceDto,
  CreateAttendanceDto,
  UpdateAttendanceDto,
  AttendanceCreateEmployeeLookupDto,
  AttendanceScheduleLookupDto,
  AttendanceFilterDto,
  AttendanceTransactionDto,
  CreateAttendanceTransactionDto,
  AttendanceDashboardDto,
  AttendanceTrendDto,
  DepartmentAttendanceDashboardDto,
  AttendanceSummaryDto,
  TopPerformanceEmployeeDto,
  AttendancePerformanceDto,
  AttendancePerformanceDashboardDto,
  AttendancePerformanceStatisticsDto,
  DepartmentPerformanceSummaryDto,
  AttendancePerformanceSummaryDto,
  AttendancePerformanceFilterDto,
  AttendanceCorrectionDto,
  CreateAttendanceCorrectionDto,
  RejectAttendanceCorrectionDto,
  AttendancePolicyDto,
  CreateAttendancePolicyDto,
  UpdateAttendancePolicyDto,
  AttendanceDeviceDto,
  CreateAttendanceDeviceDto,
  UpdateAttendanceDeviceDto,
  AttendanceDeviceLookupDto,
  EmployeeAttendanceDeviceDto,
  CreateEmployeeAttendanceDeviceDto,
  UpdateEmployeeAttendanceDeviceDto,
  CreateReceiveAttendanceLogDto,
  AttendanceLogDto,
  AttendanceReportFilterDto,
  LateAttendanceFilterDto,
  AbsentAttendanceFilterDto,
  AttendanceReportItemDto,
  LateAttendanceReportItemDto,
  AbsentAttendanceReportItemDto,
  TopLateEmployeeDto,
  TopAbsentEmployeeDto,
  OvertimeReportFilterDto,
  OvertimeReportUnifiedDto,
  CreateManualOvertimeDto,
  UpdateOvertimeDto,
  CancelEmployeeOvertimeDto,
  BulkApproveOvertimeDto,
  CreateOvertimeApprovalSelectionDto,
  OvertimeApprovalSelectionResponse,
  OvertimeResponse,
  OvertimeListResponse,
  OvertimeActionResponse,
  BulkApproveOvertimeResponse,
} from "../types/attendance.types";
import type { PagedResult } from "../../../services/api/types";

export async function getAttendance(
  filters?: AttendanceFilterDto,
): Promise<ApiResult<PagedResult<AttendanceDto>>> {
  const response = await apiClient.get<ApiResult<PagedResult<AttendanceDto>>>(
    "/hr/attendance",
    { params: filters },
  );
  return response.data;
}

export async function createAttendance(
  request: CreateAttendanceDto,
): Promise<ApiResult<AttendanceDto>> {
  const response = await apiClient.post<ApiResult<AttendanceDto>>(
    "/hr/attendance",
    request,
  );
  return response.data;
}

export async function getAttendanceCreateEmployeeLookup(): Promise<
  ApiResult<AttendanceCreateEmployeeLookupDto[]>
> {
  const response = await apiClient.get<
    ApiResult<AttendanceCreateEmployeeLookupDto[]>
  >("/hr/attendance/create-options/employees");
  return response.data;
}

export async function getAttendanceCreateEmployeeSchedule(
  employeeId: number,
): Promise<ApiResult<AttendanceScheduleLookupDto | null>> {
  const response = await apiClient.get<
    ApiResult<AttendanceScheduleLookupDto | null>
  >(`/hr/attendance/create-options/employees/${employeeId}/schedule`);
  return response.data;
}

export async function updateAttendance(
  id: number,
  request: UpdateAttendanceDto,
): Promise<ApiResult<AttendanceDto>> {
  const response = await apiClient.put<ApiResult<AttendanceDto>>(
    `/hr/attendance/${id}`,
    request,
  );
  return response.data;
}

export async function deleteAttendance(
  id: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.delete<ApiResult<null>>(`/hr/attendance/${id}`);
  return response.data;
}

export async function getAttendanceDashboard(
  date?: string,
): Promise<ApiResult<AttendanceDashboardDto>> {
  const response = await apiClient.get<ApiResult<AttendanceDashboardDto>>(
    "/attendance/queries/dashboard",
    { params: { date } },
  );
  return response.data;
}

export async function getAttendanceTrend(
  from?: string,
  to?: string,
): Promise<ApiResult<AttendanceTrendDto[]>> {
  const response = await apiClient.get<ApiResult<AttendanceTrendDto[]>>(
    "/attendance/queries/trend",
    { params: { from, to } },
  );
  return response.data;
}

export async function getDepartmentAttendanceDashboard(
  date?: string,
): Promise<ApiResult<DepartmentAttendanceDashboardDto[]>> {
  const response = await apiClient.get<ApiResult<DepartmentAttendanceDashboardDto[]>>(
    "/attendance/queries/department-dashboard",
    { params: { date } },
  );
  return response.data;
}

export async function getTopPerformanceEmployees(
  year: number,
  month: number,
  top?: number,
): Promise<ApiResult<TopPerformanceEmployeeDto[]>> {
  const response = await apiClient.get<ApiResult<TopPerformanceEmployeeDto[]>>(
    "/attendance/queries/top-performance",
    { params: { year, month, top } },
  );
  return response.data;
}

export async function getLowPerformanceEmployees(
  year: number,
  month: number,
  top?: number,
): Promise<ApiResult<TopPerformanceEmployeeDto[]>> {
  const response = await apiClient.get<ApiResult<TopPerformanceEmployeeDto[]>>(
    "/attendance/queries/low-performance",
    { params: { year, month, top } },
  );
  return response.data;
}

export async function getAttendanceQueriesAll(): Promise<
  ApiResult<PagedResult<AttendanceDto>>
> {
  const response = await apiClient.get<
    ApiResult<PagedResult<AttendanceDto>>
  >("/attendance/queries/all");
  return response.data;
}

export async function getAttendanceQueryById(
  id: number,
): Promise<ApiResult<AttendanceDto>> {
  const response = await apiClient.get<ApiResult<AttendanceDto>>(
    `/attendance/queries/${id}`,
  );
  return response.data;
}

export async function getAttendanceQueryByEmployee(
  employeeId: number,
): Promise<ApiResult<AttendanceDto[]>> {
  const response = await apiClient.get<ApiResult<AttendanceDto[]>>(
    `/attendance/queries/employee/${employeeId}`,
  );
  return response.data;
}

export async function getAttendanceDailyQuery(
  date: string,
): Promise<ApiResult<AttendanceDto[]>> {
  const response = await apiClient.get<ApiResult<AttendanceDto[]>>(
    "/attendance/queries/daily",
    { params: { date } },
  );
  return response.data;
}

export async function getAttendanceMonthlySummary(
  employeeId: number,
  month: number,
  year: number,
): Promise<ApiResult<AttendanceSummaryDto>> {
  const response = await apiClient.get<ApiResult<AttendanceSummaryDto>>(
    "/attendance/queries/monthly-summary",
    { params: { employeeId, month, year } },
  );
  return response.data;
}

export async function getAttendancePerformanceMonth(
  employeeId: number,
  year: number,
  month: number,
): Promise<ApiResult<AttendancePerformanceDto>> {
  const response = await apiClient.get<ApiResult<AttendancePerformanceDto>>(
    "/attendance/performance/Month",
    { params: { employeeId, year, month } },
  );
  return response.data;
}

export async function getAttendancePerformanceHistory(
  employeeId: number,
): Promise<ApiResult<AttendancePerformanceDto[]>> {
  const response = await apiClient.get<ApiResult<AttendancePerformanceDto[]>>(
    `/attendance/performance/${employeeId}/history`,
  );
  return response.data;
}

export async function getAttendancePerformanceTop(
  year: number,
  month: number,
  top?: number,
): Promise<ApiResult<TopPerformanceEmployeeDto[]>> {
  const response = await apiClient.get<ApiResult<TopPerformanceEmployeeDto[]>>(
    "/attendance/performance/top",
    { params: { year, month, top } },
  );
  return response.data;
}

export async function getAttendancePerformanceLowest(
  year: number,
  month: number,
  top?: number,
): Promise<ApiResult<TopPerformanceEmployeeDto[]>> {
  const response = await apiClient.get<ApiResult<TopPerformanceEmployeeDto[]>>(
    "/attendance/performance/lowest",
    { params: { year, month, top } },
  );
  return response.data;
}

export async function getAttendancePerformancePaged(
  filter: AttendancePerformanceFilterDto,
  pageNumber: number,
  pageSize: number,
): Promise<ApiResult<PagedResult<AttendancePerformanceDto>>> {
  const response = await apiClient.post<ApiResult<PagedResult<AttendancePerformanceDto>>>(
    "/attendance/performance/paged",
    filter,
    { params: { pageNumber, pageSize } },
  );
  return response.data;
}

export async function getAttendancePerformanceDashboard(
  year: number,
  month: number,
): Promise<ApiResult<AttendancePerformanceDashboardDto>> {
  const response = await apiClient.get<ApiResult<AttendancePerformanceDashboardDto>>(
    "/attendance/performance/dashboard",
    { params: { year, month } },
  );
  return response.data;
}

export async function getAttendancePerformanceStatistics(
  year: number,
  month: number,
): Promise<ApiResult<AttendancePerformanceStatisticsDto>> {
  const response = await apiClient.get<ApiResult<AttendancePerformanceStatisticsDto>>(
    "/attendance/performance/statistics",
    { params: { year, month } },
  );
  return response.data;
}

export async function getAttendancePerformanceEmployeesSummary(
  year: number,
  month: number,
): Promise<ApiResult<AttendancePerformanceSummaryDto[]>> {
  const response = await apiClient.get<ApiResult<AttendancePerformanceSummaryDto[]>>(
    "/attendance/performance/employees-summary",
    { params: { year, month } },
  );
  return response.data;
}

export async function getAttendancePerformanceDepartmentsSummary(
  year: number,
  month: number,
): Promise<ApiResult<DepartmentPerformanceSummaryDto[]>> {
  const response = await apiClient.get<ApiResult<DepartmentPerformanceSummaryDto[]>>(
    "/attendance/performance/departments-summary",
    { params: { year, month } },
  );
  return response.data;
}

export async function calculateAttendancePerformance(
  employeeId: number,
  year: number,
  month: number,
): Promise<ApiResult<void>> {
  const response = await apiClient.post<ApiResult<void>>(
    "/attendance/performance/calculate",
    null,
    { params: { employeeId, year, month } },
  );
  return response.data;
}

export async function calculateAttendancePerformanceAll(
  year: number,
  month: number,
): Promise<ApiResult<void>> {
  const response = await apiClient.post<ApiResult<void>>(
    "/attendance/performance/calculate/ALL",
    null,
    { params: { year, month } },
  );
  return response.data;
}

export async function getAttendanceCorrectionsPending(
): Promise<ApiResult<AttendanceCorrectionDto[]>> {
  const response = await apiClient.get<ApiResult<AttendanceCorrectionDto[]>>(
    "/attendance-corrections/pending",
  );
  return response.data;
}

export async function createAttendanceCorrection(
  request: CreateAttendanceCorrectionDto,
): Promise<ApiResult<AttendanceCorrectionDto>> {
  const response = await apiClient.post<ApiResult<AttendanceCorrectionDto>>(
    "/attendance-corrections",
    request,
  );
  return response.data;
}

export async function approveAttendanceCorrection(
  id: number,
): Promise<ApiResult<boolean>> {
  const response = await apiClient.post<ApiResult<boolean>>(
    `/attendance-corrections/${id}/approve`,
  );
  return response.data;
}

export async function rejectAttendanceCorrection(
  id: number,
  request: RejectAttendanceCorrectionDto,
): Promise<ApiResult<boolean>> {
  // Mirrors the backend RejectAttendanceCorrectionValidator 500-character
  // cap so oversized reasons fail fast without a network round-trip.
  if (request.rejectionReason.length > 500) {
    return {
      success: false,
      message: "Rejection reason must not exceed 500 characters.",
      data: null,
    };
  }

  const response = await apiClient.post<ApiResult<boolean>>(
    `/attendance-corrections/${id}/reject`,
    request,
  );
  return response.data;
}

export async function getAttendanceDevices(
  filters?: {
    search?: string;
    isActive?: boolean;
    connectionType?: number;
    pageNumber?: number;
    pageSize?: number;
  },
): Promise<ApiResult<PagedResult<AttendanceDeviceDto>>> {
  const response = await apiClient.get<ApiResult<PagedResult<AttendanceDeviceDto>>>(
    "/hr/attendance-devices",
    {
      params: {
        search: filters?.search,
        isActive: filters?.isActive ?? undefined,
        connectionType: filters?.connectionType ?? undefined,
        pageNumber: filters?.pageNumber ?? 1,
        pageSize: filters?.pageSize ?? 20,
      },
    },
  );
  return response.data;
}

export async function getAttendanceDeviceById(
  id: number,
): Promise<ApiResult<AttendanceDeviceDto>> {
  const response = await apiClient.get<ApiResult<AttendanceDeviceDto>>(
    `/hr/attendance-devices/${id}`,
  );
  return response.data;
}

export async function createAttendanceDevice(
  request: CreateAttendanceDeviceDto,
): Promise<ApiResult<AttendanceDeviceDto>> {
  const response = await apiClient.post<ApiResult<AttendanceDeviceDto>>(
    "/hr/attendance-devices",
    request,
  );
  return response.data;
}

export async function updateAttendanceDevice(
  id: number,
  request: UpdateAttendanceDeviceDto,
): Promise<ApiResult<AttendanceDeviceDto>> {
  const response = await apiClient.put<ApiResult<AttendanceDeviceDto>>(
    `/hr/attendance-devices/${id}`,
    request,
  );
  return response.data;
}

export async function deleteAttendanceDevice(
  id: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.delete<ApiResult<null>>(`/hr/attendance-devices/${id}`);
  return response.data;
}

export async function activateAttendanceDevice(
  id: number,
): Promise<ApiResult<AttendanceDeviceDto>> {
  const response = await apiClient.put<ApiResult<AttendanceDeviceDto>>(
    `/hr/attendance-devices/${id}/activate`,
  );
  return response.data;
}

export async function deactivateAttendanceDevice(
  id: number,
): Promise<ApiResult<AttendanceDeviceDto>> {
  const response = await apiClient.put<ApiResult<AttendanceDeviceDto>>(
    `/hr/attendance-devices/${id}/deactivate`,
  );
  return response.data;
}

export async function receiveAttendanceLogs(
  request: CreateReceiveAttendanceLogDto,
): Promise<ApiResult<AttendanceLogDto>> {
  const response = await apiClient.post<ApiResult<AttendanceLogDto>>(
    "/hr/attendance-logs/receive",
    request,
  );
  return response.data;
}

export async function getAttendanceTransactions(
  attendanceRecordId: number,
): Promise<ApiResult<AttendanceTransactionDto[]>> {
  const response = await apiClient.get<ApiResult<AttendanceTransactionDto[]>>(
    `/AttendanceTransactions/attendance/${attendanceRecordId}`,
  );
  return response.data;
}

export async function createAttendanceTransaction(
  request: CreateAttendanceTransactionDto,
): Promise<ApiResult<AttendanceTransactionDto>> {
  const response = await apiClient.post<ApiResult<AttendanceTransactionDto>>(
    "/AttendanceTransactions",
    request,
  );
  return response.data;
}

export async function getAttendancePolicy(
): Promise<ApiResult<AttendancePolicyDto[]>> {
  const response = await apiClient.get<ApiResult<AttendancePolicyDto[]>>(
    "/AttendancePolicy",
  );
  return response.data;
}

export async function getAttendancePolicyById(
  id: number,
): Promise<ApiResult<AttendancePolicyDto>> {
  const response = await apiClient.get<ApiResult<AttendancePolicyDto>>(
    `/AttendancePolicy/${id}`,
  );
  return response.data;
}

export async function createAttendancePolicy(
  request: CreateAttendancePolicyDto,
): Promise<ApiResult<AttendancePolicyDto>> {
  const response = await apiClient.post<ApiResult<AttendancePolicyDto>>(
    "/AttendancePolicy",
    request,
  );
  return response.data;
}

export async function updateAttendancePolicy(
  id: number,
  request: UpdateAttendancePolicyDto,
): Promise<ApiResult<AttendancePolicyDto>> {
  const response = await apiClient.put<ApiResult<AttendancePolicyDto>>(
    `/AttendancePolicy/${id}`,
    request,
  );
  return response.data;
}

export async function deleteAttendancePolicy(
  id: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.delete<ApiResult<null>>(`/AttendancePolicy/${id}`);
  return response.data;
}

export async function exportAttendanceDaily(): Promise<ApiResult<Blob>> {
  const response = await apiClient.get<ApiResult<Blob>>(
    "/attendance/queries/export-daily",
  );
  return response.data;
}

export async function exportAttendance(): Promise<ApiResult<Blob>> {
  const response = await apiClient.get<ApiResult<Blob>>(
    "/attendance/queries/export",
  );
  return response.data;
}

export async function exportAttendancePerformance(
): Promise<ApiResult<Blob>> {
  const response = await apiClient.get<ApiResult<Blob>>(
    "/attendance/queries/export-performance",
  );
  return response.data;
}

export async function exportAttendanceEmployeePerformance(
): Promise<ApiResult<Blob>> {
  const response = await apiClient.get<ApiResult<Blob>>(
    "/attendance/queries/export-EmployeePerformance",
  );
  return response.data;
}

export async function exportAttendanceEmployee(
): Promise<ApiResult<Blob>> {
  const response = await apiClient.get<ApiResult<Blob>>(
    "/attendance/queries/export-employee",
  );
  return response.data;
}

// ============================================================
// Attendance Device Lookup
// ============================================================

export async function getAttendanceDeviceLookup(): Promise<
  ApiResult<AttendanceDeviceLookupDto[]>
> {
  const response = await apiClient.get<
    ApiResult<AttendanceDeviceLookupDto[]>
  >("/hr/attendance-devices/lookup");
  return response.data;
}

// ============================================================
// Employee-Attendance Device Mapping
// ============================================================

export async function getEmployeesByDevice(
  deviceId: number,
): Promise<ApiResult<EmployeeAttendanceDeviceDto[]>> {
  const response = await apiClient.get<
    ApiResult<EmployeeAttendanceDeviceDto[]>
  >(`/hr/employee-attendance-devices/device/${deviceId}`);
  return response.data;
}

export async function getDevicesByEmployee(
  employeeId: number,
): Promise<ApiResult<EmployeeAttendanceDeviceDto[]>> {
  const response = await apiClient.get<
    ApiResult<EmployeeAttendanceDeviceDto[]>
  >(`/hr/employee-attendance-devices/employee/${employeeId}`);
  return response.data;
}

export async function createEmployeeAttendanceDevice(
  request: CreateEmployeeAttendanceDeviceDto,
): Promise<ApiResult<EmployeeAttendanceDeviceDto>> {
  const response = await apiClient.post<
    ApiResult<EmployeeAttendanceDeviceDto>
  >("/hr/employee-attendance-devices", request);
  return response.data;
}

export async function updateEmployeeAttendanceDevice(
  id: number,
  request: UpdateEmployeeAttendanceDeviceDto,
): Promise<ApiResult<EmployeeAttendanceDeviceDto>> {
  const response = await apiClient.put<
    ApiResult<EmployeeAttendanceDeviceDto>
  >(`/hr/employee-attendance-devices/${id}`, request);
  return response.data;
}

export async function deleteEmployeeAttendanceDevice(
  id: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.delete<ApiResult<null>>(
    `/hr/employee-attendance-devices/${id}`,
  );
  return response.data;
}

// ============================================================
// Attendance Reports (backend: api/AttendanceReport)
// ============================================================

export async function getAttendanceReportPaged(
  filter: AttendanceReportFilterDto,
  pageNumber: number,
  pageSize: number,
  sortBy?: string,
  descending?: boolean,
  search?: string,
): Promise<ApiResult<PagedResult<AttendanceReportItemDto>>> {
  const response = await apiClient.get<ApiResult<PagedResult<AttendanceReportItemDto>>>(
    "/AttendanceReport/paged",
    {
      params: {
        ...filter,
        pageNumber,
        pageSize,
        sortBy: sortBy ?? undefined,
        descending: descending ?? undefined,
        search: search ?? undefined,
      },
    },
  );
  return response.data;
}

export async function getLateReportPaged(
  filter: LateAttendanceFilterDto,
  pageNumber: number,
  pageSize: number,
  sortBy?: string,
  descending?: boolean,
): Promise<ApiResult<PagedResult<LateAttendanceReportItemDto>>> {
  const response = await apiClient.get<ApiResult<PagedResult<LateAttendanceReportItemDto>>>(
    "/AttendanceReport/late/paged",
    {
      params: {
        ...filter,
        pageNumber,
        pageSize,
        sortBy: sortBy ?? undefined,
        descending: descending ?? undefined,
      },
    },
  );
  return response.data;
}

export async function getAbsentReportPaged(
  filter: AbsentAttendanceFilterDto,
  pageNumber: number,
  pageSize: number,
  sortBy?: string,
  descending?: boolean,
): Promise<ApiResult<PagedResult<AbsentAttendanceReportItemDto>>> {
  const response = await apiClient.get<ApiResult<PagedResult<AbsentAttendanceReportItemDto>>>(
    "/AttendanceReport/absent/paged",
    {
      params: {
        ...filter,
        pageNumber,
        pageSize,
        sortBy: sortBy ?? undefined,
        descending: descending ?? undefined,
      },
    },
  );
  return response.data;
}

export async function getTopLateEmployees(
  from?: string,
  to?: string,
  top?: number,
): Promise<ApiResult<TopLateEmployeeDto[]>> {
  const response = await apiClient.get<ApiResult<TopLateEmployeeDto[]>>(
    "/AttendanceReport/top-late",
    { params: { from, to, top } },
  );
  return response.data;
}

export async function getTopAbsentEmployees(
  from?: string,
  to?: string,
  top?: number,
): Promise<ApiResult<TopAbsentEmployeeDto[]>> {
  const response = await apiClient.get<ApiResult<TopAbsentEmployeeDto[]>>(
    "/AttendanceReport/top-absent",
    { params: { from, to, top } },
  );
  return response.data;
}

// ============================================================
// Attendance Report Exports (server-side, return Blob)
// ============================================================

export async function exportAttendanceReport(
  filter: AttendanceReportFilterDto,
): Promise<Blob> {
  const response = await apiClient.get("/AttendanceReport/export", {
    params: filter,
    responseType: "blob",
  });
  return response.data;
}

export async function exportLateReport(
  filter: LateAttendanceFilterDto,
): Promise<Blob> {
  const response = await apiClient.get("/AttendanceReport/export-late", {
    params: filter,
    responseType: "blob",
  });
  return response.data;
}

export async function exportAbsentReport(
  filter: AbsentAttendanceFilterDto,
): Promise<Blob> {
  const response = await apiClient.get("/AttendanceReport/export-absent", {
    params: filter,
    responseType: "blob",
  });
  return response.data;
}

export async function exportTopLateEmployees(
  from?: string,
  to?: string,
  top?: number,
): Promise<Blob> {
  const response = await apiClient.get("/AttendanceReport/export-top-late", {
    params: { from, to, top },
    responseType: "blob",
  });
  return response.data;
}

export async function exportTopAbsentEmployees(
  from?: string,
  to?: string,
  top?: number,
): Promise<Blob> {
  const response = await apiClient.get("/AttendanceReport/export-top-absent", {
    params: { from, to, top },
    responseType: "blob",
  });
  return response.data;
}

// ============================================================
// Overtime Reports (backend: api/OvertimeReports)
// ============================================================

export async function getOvertimeReport(
  filter: OvertimeReportFilterDto,
): Promise<ApiResult<OvertimeReportUnifiedDto>> {
  const response = await apiClient.get<ApiResult<OvertimeReportUnifiedDto>>(
    "/OvertimeReports",
    { params: filter },
  );
  return response.data;
}

export async function exportOvertimeReport(
  filter: OvertimeReportFilterDto,
): Promise<Blob> {
  const response = await apiClient.get("/OvertimeReports/export", {
    params: filter,
    responseType: "blob",
  });
  return response.data;
}

export async function exportOvertimePdf(
  filter: OvertimeReportFilterDto,
): Promise<Blob> {
  const response = await apiClient.get("/OvertimeReports/export/Pdf", {
    params: filter,
    responseType: "blob",
  });
  return response.data;
}

export async function exportOvertimeEmployeeReport(
  filter: OvertimeReportFilterDto,
): Promise<Blob> {
  const response = await apiClient.get("/OvertimeReports/export/employee", {
    params: filter,
  });
  return response.data;
}

// ============================================================
// Overtime Operations (backend: api/EmployeeOvertimes)
// ============================================================

export async function getOvertimes(
  pageNumber = 1,
  pageSize = 100,
): Promise<OvertimeListResponse> {
  const response = await apiClient.get<OvertimeListResponse>(
    "/EmployeeOvertimes",
    { params: { pageNumber, pageSize } },
  );
  return response.data;
}

export async function getOvertime(
  id: number,
): Promise<OvertimeResponse> {
  const response = await apiClient.get<OvertimeResponse>(
    `/EmployeeOvertimes/${id}`,
  );
  return response.data;
}

export async function getEmployeeOvertimes(
  employeeId: number,
  pageNumber = 1,
  pageSize = 100,
): Promise<OvertimeListResponse> {
  const response = await apiClient.get<OvertimeListResponse>(
    `/EmployeeOvertimes/employee/${employeeId}`,
    { params: { pageNumber, pageSize } },
  );
  return response.data;
}

export async function getPendingOvertimes(
  pageNumber = 1,
  pageSize = 100,
): Promise<OvertimeListResponse> {
  const response = await apiClient.get<OvertimeListResponse>(
    "/EmployeeOvertimes/pending",
    { params: { pageNumber, pageSize } },
  );
  return response.data;
}

export async function getUnpaidOvertimes(
  pageNumber = 1,
  pageSize = 100,
): Promise<OvertimeListResponse> {
  const response = await apiClient.get<OvertimeListResponse>(
    "/EmployeeOvertimes/unpaid",
    { params: { pageNumber, pageSize } },
  );
  return response.data;
}

export async function createOvertime(
  dto: CreateManualOvertimeDto,
): Promise<OvertimeActionResponse> {
  const response = await apiClient.post<OvertimeActionResponse>(
    "/EmployeeOvertimes",
    dto,
  );
  return response.data;
}

export async function updateOvertime(
  id: number,
  dto: UpdateOvertimeDto,
): Promise<OvertimeActionResponse> {
  const response = await apiClient.put<OvertimeActionResponse>(
    `/EmployeeOvertimes/${id}/UpdateOvertime`,
    dto,
  );
  return response.data;
}

export async function approveOvertime(
  id: number,
): Promise<OvertimeActionResponse> {
  const response = await apiClient.put<OvertimeActionResponse>(
    `/EmployeeOvertimes/${id}/approve`,
  );
  return response.data;
}

/** Backend `POST /EmployeeOvertimes/bulk-approve` → `Result<BulkApproveOvertimeResultDto>`. */
export async function bulkApproveOvertime(
  dto: BulkApproveOvertimeDto,
): Promise<BulkApproveOvertimeResponse> {
  const response = await apiClient.post<BulkApproveOvertimeResponse>(
    "/EmployeeOvertimes/bulk-approve",
    dto,
  );
  return response.data;
}

/**
 * Backend `POST /EmployeeOvertimes/approval-selection` → server-authoritative
 * snapshot of the Pending IDs matching the current filters.
 */
export async function createOvertimeApprovalSelection(
  dto: CreateOvertimeApprovalSelectionDto,
): Promise<OvertimeApprovalSelectionResponse> {
  const response = await apiClient.post<OvertimeApprovalSelectionResponse>(
    "/EmployeeOvertimes/approval-selection",
    dto,
  );
  return response.data;
}

export async function deleteOvertimeApprovalSelection(
  token: string,
): Promise<OvertimeActionResponse> {
  const response = await apiClient.delete<OvertimeActionResponse>(
    `/EmployeeOvertimes/approval-selection/${token}`,
  );
  return response.data;
}

/** Backend binds `reject` as `[FromBody] string reason` → raw JSON string body. */
export async function rejectOvertime(
  id: number,
  reason: string,
): Promise<OvertimeActionResponse> {
  const response = await apiClient.put<OvertimeActionResponse>(
    `/EmployeeOvertimes/${id}/reject`,
    JSON.stringify(reason),
    { headers: { "Content-Type": "application/json" } },
  );
  return response.data;
}

export async function cancelOvertime(
  id: number,
  dto: CancelEmployeeOvertimeDto,
): Promise<OvertimeActionResponse> {
  const response = await apiClient.put<OvertimeActionResponse>(
    `/EmployeeOvertimes/${id}/cancel`,
    dto,
  );
  return response.data;
}

export async function deleteOvertime(
  id: number,
): Promise<OvertimeActionResponse> {
  const response = await apiClient.delete<OvertimeActionResponse>(
    `/EmployeeOvertimes/${id}`,
  );
  return response.data;
}