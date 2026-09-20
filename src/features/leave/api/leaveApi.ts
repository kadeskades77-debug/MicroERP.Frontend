import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type {
  CreateLeaveBalanceDto,
  CreateLeaveDto,
  LeaveBalanceDto,
  LeaveBalanceReportDto,
  LeaveBalanceReportFilterDto,
  LeaveBalanceSummaryDto,
  LeaveDto,
  LeaveListDto,
  LeaveReportDto,
  LeaveReportFilterDto,
  LeaveSummaryDto,
  RejectLeaveDto,
  UpdateLeaveBalanceDto,
  UpdateLeaveDto,
} from "../types/leave.types";
import type { CreateSpecialLeaveDto, SpecialLeaveDto, SpecialLeaveReportDto, SpecialLeaveReportFilterDto, SpecialLeaveSummaryDto } from "../types/specialLeave.types";

export async function getLeaveReports(
  filter: LeaveReportFilterDto,
): Promise<ApiResult<LeaveReportDto[]>> {
  const { data } = await apiClient.get<ApiResult<LeaveReportDto[]>>(
    "/leave-reports",
    { params: filter },
  );
  return data;
}

export async function getLeaveSummary(
  filter: LeaveReportFilterDto,
): Promise<ApiResult<LeaveSummaryDto>> {
  const { data } = await apiClient.get<ApiResult<LeaveSummaryDto>>(
    "/leave-reports/summary",
    { params: filter },
  );
  return data;
}

export async function getLeaveBalanceReports(
  filter: LeaveBalanceReportFilterDto,
): Promise<ApiResult<LeaveBalanceReportDto[]>> {
  const { data } = await apiClient.get<ApiResult<LeaveBalanceReportDto[]>>(
    "/leave-balance-reports",
    { params: filter },
  );
  return data;
}

export async function getLeaveBalanceSummary(
  filter: LeaveBalanceReportFilterDto,
): Promise<ApiResult<LeaveBalanceSummaryDto>> {
  const { data } = await apiClient.get<ApiResult<LeaveBalanceSummaryDto>>(
    "/leave-balance-reports/summary",
    { params: filter },
  );
  return data;
}

export async function getLeavesByEmployee(
  employeeId: number,
): Promise<ApiResult<LeaveListDto[]>> {
  const { data } = await apiClient.get<ApiResult<LeaveListDto[]>>(
    `/employees/${employeeId}/leaves`,
  );
  return data;
}

export async function getLeaveById(
  id: number,
): Promise<ApiResult<LeaveDto>> {
  const { data } = await apiClient.get<ApiResult<LeaveDto>>(
    `/employee-leaves/${id}`,
  );
  return data;
}

export async function createLeave(
  dto: CreateLeaveDto,
): Promise<ApiResult<LeaveDto>> {
  const { data } = await apiClient.post<ApiResult<LeaveDto>>(
    "/employees/leaves",
    dto,
  );
  return data;
}

export async function updateLeave(
  id: number,
  dto: UpdateLeaveDto,
): Promise<ApiResult<LeaveDto>> {
  const { data } = await apiClient.put<ApiResult<LeaveDto>>(
    `/employee-leaves/${id}`,
    dto,
  );
  return data;
}

export async function approveLeave(
  id: number,
): Promise<ApiResult<LeaveDto>> {
  const { data } = await apiClient.post<ApiResult<LeaveDto>>(
    `/employee-leaves/${id}/approve`,
  );
  return data;
}

export async function rejectLeave(
  id: number,
  dto: RejectLeaveDto,
): Promise<ApiResult<LeaveDto>> {
  const { data } = await apiClient.post<ApiResult<LeaveDto>>(
    `/employee-leaves/${id}/reject`,
    dto,
  );
  return data;
}

export async function cancelLeave(
  employeeId: number,
  id: number,
): Promise<ApiResult<LeaveDto>> {
  const { data } = await apiClient.post<ApiResult<LeaveDto>>(
    `/employee-leaves/${employeeId}/${id}/cancel`,
  );
  return data;
}

export async function getCurrentUserEmployee(): Promise<
  ApiResult<{ id: number; userId: string; fullName: string }>
> {
  const { data } = await apiClient.get<
    ApiResult<{ id: number; userId: string; fullName: string }>
  >("/Employee/me");
  return data;
}

export async function getMyLeaveBalance(
  year?: number,
): Promise<ApiResult<LeaveBalanceDto[]>> {
  const { data } = await apiClient.get<ApiResult<LeaveBalanceDto[]>>(
    "/my-employee/leave-balance",
    { params: year ? { year } : undefined },
  );
  return data;
}

// === LEAVE BALANCE CRUD (employee-scoped) ===

export async function getLeaveBalancesByEmployeeAndYear(
  employeeId: number,
  year: number,
): Promise<ApiResult<LeaveBalanceDto[]>> {
  const { data } = await apiClient.get<ApiResult<LeaveBalanceDto[]>>(
    `/employees/${employeeId}/leave-balances`,
    { params: { year } },
  );
  return data;
}

export async function createEmployeeLeaveBalance(
  employeeId: number,
  dto: CreateLeaveBalanceDto,
): Promise<ApiResult<LeaveBalanceDto>> {
  const { data } = await apiClient.post<ApiResult<LeaveBalanceDto>>(
    `/employees/${employeeId}/leave-balances`,
    dto,
  );
  return data;
}

export async function updateEmployeeLeaveBalance(
  employeeId: number,
  balanceId: number,
  dto: UpdateLeaveBalanceDto,
): Promise<ApiResult<LeaveBalanceDto>> {
  const { data } = await apiClient.put<ApiResult<LeaveBalanceDto>>(
    `/employees/${employeeId}/leave-balances/${balanceId}`,
    dto,
  );
  return data;
}

export async function deleteEmployeeLeaveBalance(
  employeeId: number,
  balanceId: number,
): Promise<ApiResult<null>> {
  const { data } = await apiClient.delete<ApiResult<null>>(
    `/employees/${employeeId}/leave-balances/${balanceId}`,
  );
  return data;
}

// === LEAVE BALANCE REPORT EXPORTS ===

export async function exportLeaveBalanceReport(
  filter: LeaveBalanceReportFilterDto,
): Promise<Blob> {
  const response = await apiClient.get("/leave-balance-reports/export", {
    params: filter,
    responseType: "blob",
  });
  return response.data;
}

export async function exportLeaveBalanceSummaryReport(
  filter: LeaveBalanceReportFilterDto,
): Promise<Blob> {
  const response = await apiClient.get("/leave-balance-reports/export/summary", {
    params: filter,
    responseType: "blob",
  });
  return response.data;
}

export async function exportLeaveBalanceReportPdf(
  filter: LeaveBalanceReportFilterDto,
): Promise<Blob> {
  const response = await apiClient.get("/leave-balance-reports/export/pdf", {
    params: filter,
    responseType: "blob",
  });
  return response.data;
}

export async function exportLeaveBalanceSummaryReportPdf(
  filter: LeaveBalanceReportFilterDto,
): Promise<Blob> {
  const response = await apiClient.get("/leave-balance-reports/export/summary/pdf", {
    params: filter,
    responseType: "blob",
  });
  return response.data;
}

export async function getSpecialLeaves(): Promise<
  ApiResult<SpecialLeaveDto[]>
> {
  const { data } = await apiClient.get<ApiResult<SpecialLeaveDto[]>>(
    "/special-leaves",
  );
  return data;
}

export async function getSpecialLeaveById(
  id: number,
): Promise<ApiResult<SpecialLeaveDto>> {
  const { data } = await apiClient.get<ApiResult<SpecialLeaveDto>>(
    `/special-leaves/${id}`,
  );
  return data;
}

export async function createSpecialLeave(
  employeeId: number,
  dto: CreateSpecialLeaveDto,
): Promise<ApiResult<SpecialLeaveDto>> {
  const { data } = await apiClient.post<ApiResult<SpecialLeaveDto>>(
    "/special-leaves",
    dto,
    { params: { employeeId } },
  );
  return data;
}

export async function cancelSpecialLeave(
  id: number,
): Promise<ApiResult<SpecialLeaveDto>> {
  const { data } = await apiClient.put<ApiResult<SpecialLeaveDto>>(
    `/special-leaves/${id}/cancel`,
  );
  return data;
}

// === SPECIAL LEAVE REPORTS ===
export async function getSpecialLeaveReports(
  filter: SpecialLeaveReportFilterDto,
): Promise<ApiResult<SpecialLeaveReportDto[]>> {
  const { data } = await apiClient.get<ApiResult<SpecialLeaveReportDto[]>>(
    "/api/special-leave-reports",
    { params: filter },
  );
  return data;
}

export async function getSpecialLeaveSummary(
  filter: SpecialLeaveReportFilterDto,
): Promise<ApiResult<SpecialLeaveSummaryDto>> {
  const { data } = await apiClient.get<ApiResult<SpecialLeaveSummaryDto>>(
    "/api/special-leave-reports/summary",
    { params: filter },
  );
  return data;
}

// === SPECIAL LEAVE REPORT EXPORTS ===
export async function exportSpecialLeaveReport(
  filter: SpecialLeaveReportFilterDto,
): Promise<Blob> {
  const response = await apiClient.get("/api/special-leave-reports/export", {
    params: filter,
    responseType: "blob",
  });
  return response.data;
}

export async function exportSpecialLeaveSummary(
  filter: SpecialLeaveReportFilterDto,
): Promise<Blob> {
  const response = await apiClient.get("/api/special-leave-reports/export/summary", {
    params: filter,
    responseType: "blob",
  });
  return response.data;
}

export async function exportSpecialLeaveReportPdf(
  filter: SpecialLeaveReportFilterDto,
): Promise<Blob> {
  const response = await apiClient.get("/api/special-leave-reports/export/pdf", {
    params: filter,
    responseType: "blob",
  });
  return response.data;
}

export async function exportSpecialLeaveSummaryPdf(
  filter: SpecialLeaveReportFilterDto,
): Promise<Blob> {
  const response = await apiClient.get("/api/special-leave-reports/export/summary/pdf", {
    params: filter,
    responseType: "blob",
  });
  return response.data;
}
