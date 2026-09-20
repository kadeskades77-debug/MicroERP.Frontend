import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type {
  AttendanceDto,
  CreateAttendanceDto,
  UpdateAttendanceDto,
  AttendanceFilterDto,
  AttendanceTransactionDto,
  CreateAttendanceTransactionDto,
  AttendanceDashboardDto,
  AttendanceTrendDto,
  DepartmentAttendanceDashboardDto,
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
  OvertimeReportItemDto,
} from "../types/attendance.types";
import type { PagedResult } from "../../../services/api/types";

export async function getAttendance(
  filters?: AttendanceFilterDto,
): Promise<ApiResult<AttendanceDto[]>> {
  const response = await apiClient.get<ApiResult<AttendanceDto[]>>(
    "/attendance",
    { params: filters },
  );
  return response.data;
}

export async function createAttendance(
  request: CreateAttendanceDto,
): Promise<ApiResult<AttendanceDto>> {
  const response = await apiClient.post<ApiResult<AttendanceDto>>(
    "/attendance",
    request,
  );
  return response.data;
}

export async function updateAttendance(
  id: number,
  request: UpdateAttendanceDto,
): Promise<ApiResult<AttendanceDto>> {
  const response = await apiClient.put<ApiResult<AttendanceDto>>(
    `/attendance/${id}`,
    request,
  );
  return response.data;
}

export async function deleteAttendance(
  id: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.delete<ApiResult<null>>(`/attendance/${id}`);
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

export async function getAttendanceQueriesAll(): Promise<ApiResult<any[]>> {
  const response = await apiClient.get<ApiResult<any[]>>("/attendance/queries/all");
  return response.data;
}

export async function getAttendanceQueryById(
  id: number,
): Promise<ApiResult<any>> {
  const response = await apiClient.get<ApiResult<any>>(`/attendance/queries/${id}`);
  return response.data;
}

export async function getAttendanceQueryByEmployee(
  employeeId: number,
): Promise<ApiResult<any[]>> {
  const response = await apiClient.get<ApiResult<any[]>>(
    `/attendance/queries/employee/${employeeId}`,
  );
  return response.data;
}

export async function getAttendanceDailyQuery(
  date?: string,
): Promise<ApiResult<any[]>> {
  const response = await apiClient.get<ApiResult<any[]>>(
    "/attendance/queries/daily",
    { params: { date } },
  );
  return response.data;
}

export async function getAttendanceMonthlySummary(
  date?: string,
): Promise<ApiResult<any[]>> {
  const response = await apiClient.get<ApiResult<any[]>>(
    "/attendance/queries/monthly-summary",
    { params: { date } },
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

export async function getAttendanceCorrectionById(
  id: number,
): Promise<ApiResult<AttendanceCorrectionDto>> {
  const response = await apiClient.get<ApiResult<AttendanceCorrectionDto>>(
    `/attendance-corrections/${id}`,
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
): Promise<ApiResult<AttendanceCorrectionDto>> {
  const response = await apiClient.post<ApiResult<AttendanceCorrectionDto>>(
    `/attendance-corrections/${id}/approve`,
  );
  return response.data;
}

export async function rejectAttendanceCorrection(
  id: number,
  request: RejectAttendanceCorrectionDto,
): Promise<ApiResult<AttendanceCorrectionDto>> {
  const response = await apiClient.post<ApiResult<AttendanceCorrectionDto>>(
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
    "/attendance-devices",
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
    `/attendance-devices/${id}`,
  );
  return response.data;
}

export async function createAttendanceDevice(
  request: CreateAttendanceDeviceDto,
): Promise<ApiResult<AttendanceDeviceDto>> {
  const response = await apiClient.post<ApiResult<AttendanceDeviceDto>>(
    "/attendance-devices",
    request,
  );
  return response.data;
}

export async function updateAttendanceDevice(
  id: number,
  request: UpdateAttendanceDeviceDto,
): Promise<ApiResult<AttendanceDeviceDto>> {
  const response = await apiClient.put<ApiResult<AttendanceDeviceDto>>(
    `/attendance-devices/${id}`,
    request,
  );
  return response.data;
}

export async function deleteAttendanceDevice(
  id: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.delete<ApiResult<null>>(`/attendance-devices/${id}`);
  return response.data;
}

export async function activateAttendanceDevice(
  id: number,
): Promise<ApiResult<AttendanceDeviceDto>> {
  const response = await apiClient.put<ApiResult<AttendanceDeviceDto>>(
    `/attendance-devices/${id}/activate`,
  );
  return response.data;
}

export async function deactivateAttendanceDevice(
  id: number,
): Promise<ApiResult<AttendanceDeviceDto>> {
  const response = await apiClient.put<ApiResult<AttendanceDeviceDto>>(
    `/attendance-devices/${id}/deactivate`,
  );
  return response.data;
}

export async function receiveAttendanceLogs(
  request: CreateReceiveAttendanceLogDto,
): Promise<ApiResult<AttendanceLogDto>> {
  const response = await apiClient.post<ApiResult<AttendanceLogDto>>(
    "/attendance-logs/receive",
    request,
  );
  return response.data;
}

export async function getAttendanceTransactions(
  attendanceRecordId: number,
): Promise<ApiResult<AttendanceTransactionDto[]>> {
  const response = await apiClient.get<ApiResult<AttendanceTransactionDto[]>>(
    `/attendance-transactions/attendance/${attendanceRecordId}`,
  );
  return response.data;
}

export async function createAttendanceTransaction(
  request: CreateAttendanceTransactionDto,
): Promise<ApiResult<AttendanceTransactionDto>> {
  const response = await apiClient.post<ApiResult<AttendanceTransactionDto>>(
    "/attendance-transactions",
    request,
  );
  return response.data;
}

export async function getAttendancePolicy(
): Promise<ApiResult<AttendancePolicyDto[]>> {
  const response = await apiClient.get<ApiResult<AttendancePolicyDto[]>>(
    "/attendance-policy",
  );
  return response.data;
}

export async function getAttendancePolicyById(
  id: number,
): Promise<ApiResult<AttendancePolicyDto>> {
  const response = await apiClient.get<ApiResult<AttendancePolicyDto>>(
    `/attendance-policy/${id}`,
  );
  return response.data;
}

export async function createAttendancePolicy(
  request: CreateAttendancePolicyDto,
): Promise<ApiResult<AttendancePolicyDto>> {
  const response = await apiClient.post<ApiResult<AttendancePolicyDto>>(
    "/attendance-policy",
    request,
  );
  return response.data;
}

export async function updateAttendancePolicy(
  id: number,
  request: UpdateAttendancePolicyDto,
): Promise<ApiResult<AttendancePolicyDto>> {
  const response = await apiClient.put<ApiResult<AttendancePolicyDto>>(
    `/attendance-policy/${id}`,
    request,
  );
  return response.data;
}

export async function deleteAttendancePolicy(
  id: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.delete<ApiResult<null>>(`/attendance-policy/${id}`);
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
  ApiResult<{ value: string; text: string }[]>
> {
  const response = await apiClient.get<
    ApiResult<{ value: string; text: string }[]>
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
): Promise<ApiResult<OvertimeReportItemDto[]>> {
  const response = await apiClient.get<ApiResult<OvertimeReportItemDto[]>>(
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
    responseType: "blob",
  });
  return response.data;
}