import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult, PagedResult } from "../../../services/api/types";
import type {
  BulkCreateEmployeeEvaluationDto,
  BulkCreateEmployeeEvaluationResultDto,
  CreateEmployeeEvaluationDto,
  DepartmentEvaluationExcelFilterDto,
  EmployeeEvaluationDto,
  EmployeeEvaluationExcelFilterDto,
  EmployeeEvaluationFilterDto,
  EmployeeEvaluationHistoryExcelFilterDto,
  EmployeeEvaluationListDto,
  EmployeeEvaluationRankingDto,
  EmployeeEvaluationStatisticsDto,
  EvaluationRankingFilterDto,
  EmployeeMonthlyEvaluationExcelFilterDto,
  RejectEmployeeEvaluationDto,
  UpdateEmployeeEvaluationDto,
} from "../types/employeeEvaluation.types";

// =========================================================
// Queries
// =========================================================

export async function getEmployeeEvaluationPaged(
  filter: EmployeeEvaluationFilterDto,
): Promise<ApiResult<PagedResult<EmployeeEvaluationListDto>>> {
  const { data } = await apiClient.get<ApiResult<PagedResult<EmployeeEvaluationListDto>>>(
    "/employee-evaluations",
    { params: filter },
  );
  return data;
}

export async function getEmployeeEvaluationById(
  id: number,
): Promise<ApiResult<EmployeeEvaluationDto>> {
  const { data } = await apiClient.get<ApiResult<EmployeeEvaluationDto>>(
    `/employee-evaluations/${id}`,
  );
  return data;
}

export async function getEmployeeEvaluationByEmployeeAndMonth(
  employeeId: number,
  year: number,
  month: number,
): Promise<ApiResult<EmployeeEvaluationDto>> {
  const { data } = await apiClient.get<ApiResult<EmployeeEvaluationDto>>(
    `/employee-evaluations/employee/${employeeId}/month`,
    { params: { year, month } },
  );
  return data;
}

export async function getEmployeeEvaluationStatistics(
  year: number,
  month: number,
): Promise<ApiResult<EmployeeEvaluationStatisticsDto>> {
  const { data } = await apiClient.get<ApiResult<EmployeeEvaluationStatisticsDto>>(
    "/employee-evaluations/statistics",
    { params: { year, month } },
  );
  return data;
}

export async function getEmployeeEvaluationRanking(
  filter: EvaluationRankingFilterDto,
): Promise<ApiResult<EmployeeEvaluationRankingDto[]>> {
  const { data } = await apiClient.get<ApiResult<EmployeeEvaluationRankingDto[]>>(
    "/employee-evaluations/ranking",
    { params: filter },
  );
  return data;
}

// =========================================================
// Mutations
// =========================================================

export async function createEmployeeEvaluation(
  dto: CreateEmployeeEvaluationDto,
): Promise<ApiResult<EmployeeEvaluationDto>> {
  const { data } = await apiClient.post<ApiResult<EmployeeEvaluationDto>>(
    "/employee-evaluations",
    dto,
  );
  return data;
}

export async function updateEmployeeEvaluation(
  id: number,
  dto: UpdateEmployeeEvaluationDto,
): Promise<ApiResult<EmployeeEvaluationDto>> {
  const { data } = await apiClient.put<ApiResult<EmployeeEvaluationDto>>(
    `/employee-evaluations/${id}`,
    dto,
  );
  return data;
}

export async function deleteEmployeeEvaluation(
  id: number,
): Promise<ApiResult<boolean>> {
  const { data } = await apiClient.delete<ApiResult<boolean>>(
    `/employee-evaluations/${id}`,
  );
  return data;
}

export async function submitEmployeeEvaluation(
  id: number,
): Promise<ApiResult<boolean>> {
  const { data } = await apiClient.post<ApiResult<boolean>>(
    `/employee-evaluations/${id}/submit`,
  );
  return data;
}

export async function approveEmployeeEvaluation(
  id: number,
): Promise<ApiResult<boolean>> {
  const { data } = await apiClient.post<ApiResult<boolean>>(
    `/employee-evaluations/${id}/approve`,
  );
  return data;
}

export async function rejectEmployeeEvaluation(
  id: number,
  dto: RejectEmployeeEvaluationDto,
): Promise<ApiResult<boolean>> {
  const { data } = await apiClient.post<ApiResult<boolean>>(
    `/employee-evaluations/${id}/reject`,
    dto,
  );
  return data;
}

export async function bulkCreateEmployeeEvaluation(
  dto: BulkCreateEmployeeEvaluationDto,
): Promise<ApiResult<BulkCreateEmployeeEvaluationResultDto>> {
  const { data } = await apiClient.post<ApiResult<BulkCreateEmployeeEvaluationResultDto>>(
    "/employee-evaluations/bulk",
    dto,
  );
  return data;
}

// =========================================================
// Self Evaluation
// =========================================================

export async function getSelfEvaluation(
  periodId: number,
): Promise<ApiResult<EmployeeEvaluationDto>> {
  const { data } = await apiClient.get<ApiResult<EmployeeEvaluationDto>>(
    `/employee-evaluations/self/period/${periodId}`,
  );
  return data;
}

export async function createSelfEvaluation(
  dto: CreateEmployeeEvaluationDto,
): Promise<ApiResult<EmployeeEvaluationDto>> {
  const { data } = await apiClient.post<ApiResult<EmployeeEvaluationDto>>(
    "/employee-evaluations/self",
    dto,
  );
  return data;
}

export async function updateSelfEvaluation(
  id: number,
  dto: UpdateEmployeeEvaluationDto,
): Promise<ApiResult<EmployeeEvaluationDto>> {
  const { data } = await apiClient.put<ApiResult<EmployeeEvaluationDto>>(
    `/employee-evaluations/self/${id}`,
    dto,
  );
  return data;
}

export async function submitSelfEvaluation(
  id: number,
): Promise<ApiResult<boolean>> {
  const { data } = await apiClient.post<ApiResult<boolean>>(
    `/employee-evaluations/self/${id}/submit`,
  );
  return data;
}

// =========================================================
// Excel Export
// =========================================================

export async function exportAllEmployeesExcel(
  filter: EmployeeEvaluationExcelFilterDto,
): Promise<Blob> {
  const response = await apiClient.get("/employee-evaluations/export/excel", {
    params: filter,
    responseType: "blob",
  });
  return response.data;
}

export async function exportEmployeeHistoryExcel(
  filter: EmployeeEvaluationHistoryExcelFilterDto,
): Promise<Blob> {
  const response = await apiClient.get("/employee-evaluations/employee/export/excel", {
    params: filter,
    responseType: "blob",
  });
  return response.data;
}

export async function exportEmployeeMonthlyExcel(
  filter: EmployeeMonthlyEvaluationExcelFilterDto,
): Promise<Blob> {
  const response = await apiClient.get("/employee-evaluations/employee/monthly/export/excel", {
    params: filter,
    responseType: "blob",
  });
  return response.data;
}

export async function exportDepartmentExcel(
  departmentId: number,
  filter: DepartmentEvaluationExcelFilterDto,
): Promise<Blob> {
  const response = await apiClient.get(
    `/employee-evaluations/department/${departmentId}/export/excel`,
    {
      params: filter,
      responseType: "blob",
    },
  );
  return response.data;
}
