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
import { LeaveStatus, LeaveType } from "../types/leave.types";
import type { CreateSpecialLeaveDto, SpecialLeaveDto, SpecialLeaveReportDto, SpecialLeaveReportFilterDto, SpecialLeaveSummaryDto } from "../types/specialLeave.types";
import {
  SpecialLeaveStatus,
  SpecialLeaveType,
} from "../types/specialLeave.types";

function toEnumNumber(
  raw: number | string,
  maps: Array<Record<string, number | undefined>>,
): number {
  if (typeof raw === "number") return raw;

  for (const map of maps) {
    const mapped = map[raw];
    if (mapped !== undefined) return mapped;
  }

  return 0;
}

export async function getLeaveReports(
  filter: LeaveReportFilterDto,
): Promise<LeaveReportDto[]> {
  const { data } = await apiClient.get<LeaveReportDto[]>(
    "/leave-reports",
    { params: filter },
  );
  return (data ?? []).map((report) => ({
    ...report,
    leaveType: toEnumNumber(report.leaveType, [LeaveType]) as LeaveType,
    status: toEnumNumber(report.status, [LeaveStatus]) as LeaveStatus,
  }));
}

export async function getLeaveSummary(
  filter: LeaveReportFilterDto,
): Promise<LeaveSummaryDto> {
  const { data } = await apiClient.get<LeaveSummaryDto>(
    "/leave-reports/summary",
    { params: filter },
  );
  return data;
}

export async function getLeaveBalanceReports(
  filter: LeaveBalanceReportFilterDto,
): Promise<LeaveBalanceReportDto[]> {
  const { data } = await apiClient.get<LeaveBalanceReportDto[]>(
    "/leave-balance-reports",
    { params: filter },
  );
  return data;
}

export async function getLeaveBalanceSummary(
  filter: LeaveBalanceReportFilterDto,
): Promise<LeaveBalanceSummaryDto> {
  const { data } = await apiClient.get<LeaveBalanceSummaryDto>(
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
): Promise<LeaveBalanceDto[]> {
  const { data } = await apiClient.get<LeaveBalanceDto[]>(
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
  const { data } = await apiClient.get<
    ApiResult<SpecialLeaveDto[]> | SpecialLeaveDto[]
  >("/special-leaves");

  if (Array.isArray(data)) {
    return { success: true, message: "", data };
  }

  return data;
}

export async function getSpecialLeaveById(
  id: number,
): Promise<SpecialLeaveDto> {
  const { data } = await apiClient.get<
    SpecialLeaveDto | ApiResult<SpecialLeaveDto>
  >(`/special-leaves/${id}`);

  if ("success" in data) {
    return data.data as SpecialLeaveDto;
  }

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
): Promise<SpecialLeaveReportDto[]> {
  const { data } = await apiClient.get<SpecialLeaveReportDto[]>(
    "/special-leave-reports",
    { params: filter },
  );
  return (data ?? []).map((report) => ({
    ...report,
    type: toEnumNumber(report.type, [
      SpecialLeaveType,
      LeaveType,
    ]) as SpecialLeaveType,
    status: toEnumNumber(report.status, [
      SpecialLeaveStatus,
      LeaveStatus,
    ]) as SpecialLeaveStatus,
  }));
}

export async function getSpecialLeaveSummary(
  filter: SpecialLeaveReportFilterDto,
): Promise<SpecialLeaveSummaryDto> {
  const { data } = await apiClient.get<SpecialLeaveSummaryDto>(
    "/special-leave-reports/summary",
    { params: filter },
  );
  return data;
}

// === SPECIAL LEAVE REPORT EXPORTS ===
export async function exportSpecialLeaveReport(
  filter: SpecialLeaveReportFilterDto,
): Promise<Blob> {
  const response = await apiClient.get("/special-leave-reports/export", {
    params: filter,
    responseType: "blob",
  });
  return response.data;
}

export async function exportSpecialLeaveSummary(
  filter: SpecialLeaveReportFilterDto,
): Promise<Blob> {
  const response = await apiClient.get("/special-leave-reports/export/summary", {
    params: filter,
    responseType: "blob",
  });
  return response.data;
}

export async function exportSpecialLeaveReportPdf(
  filter: SpecialLeaveReportFilterDto,
): Promise<Blob> {
  const response = await apiClient.get("/special-leave-reports/export/pdf", {
    params: filter,
    responseType: "blob",
  });
  return response.data;
}

export async function exportSpecialLeaveSummaryPdf(
  filter: SpecialLeaveReportFilterDto,
): Promise<Blob> {
  const response = await apiClient.get("/special-leave-reports/export/summary/pdf", {
    params: filter,
    responseType: "blob",
  });
  return response.data;
}
