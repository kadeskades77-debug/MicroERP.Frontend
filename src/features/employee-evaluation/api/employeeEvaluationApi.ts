import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult, PagedResult } from "../../../services/api/types";
import {
  EmployeeEvaluationStatus,
  FinalRate,
  type BulkCreateEmployeeEvaluationDto,
  type BulkCreateEmployeeEvaluationResultDto,
  type CreateEmployeeEvaluationDto,
  type DepartmentEvaluationExcelFilterDto,
  type EmployeeEvaluationDto,
  type EmployeeEvaluationExcelFilterDto,
  type EmployeeEvaluationFilterDto,
  type EmployeeEvaluationHistoryExcelFilterDto,
  type EmployeeEvaluationListDto,
  type EmployeeEvaluationRankingDto,
  type EmployeeEvaluationStatisticsDto,
  type EvaluationRankingFilterDto,
  type EmployeeMonthlyEvaluationExcelFilterDto,
  type RejectEmployeeEvaluationDto,
  type UpdateEmployeeEvaluationDto,
} from "../types/employeeEvaluation.types";

// =========================================================
// Helpers
// =========================================================

const EVALUATION_STATUS_BY_NAME: Record<string, EmployeeEvaluationStatus> = {
  Draft: EmployeeEvaluationStatus.Draft,
  InProgress: EmployeeEvaluationStatus.InProgress,
  Submitted: EmployeeEvaluationStatus.Submitted,
  Approved: EmployeeEvaluationStatus.Approved,
  Rejected: EmployeeEvaluationStatus.Rejected,
};

const FINAL_RATE_BY_NAME: Record<string, FinalRate> = {
  Poor: FinalRate.Poor,
  Acceptable: FinalRate.Acceptable,
  Good: FinalRate.Good,
  VeryGood: FinalRate.VeryGood,
  Excellent: FinalRate.Excellent,
};

function normalizeEnumValue<T extends number>(
  value: T | string | null | undefined,
  byName: Record<string, T>,
  fallback: T,
): T {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === "string") {
    const named = byName[value];
    if (named !== undefined) {
      return named;
    }
    const trimmed = value.trim();
    if (trimmed !== "") {
      const numeric = Number(trimmed);
      if (Number.isFinite(numeric)) {
        return numeric as T;
      }
    }
  }
  return fallback;
}

export function normalizeEvaluationStatus(
  status: EmployeeEvaluationStatus | string | null | undefined,
): EmployeeEvaluationStatus {
  return normalizeEnumValue(
    status,
    EVALUATION_STATUS_BY_NAME,
    EmployeeEvaluationStatus.Draft,
  );
}

export function normalizeFinalRate(
  rate: FinalRate | string | null | undefined,
): FinalRate {
  return normalizeEnumValue(rate, FINAL_RATE_BY_NAME, FinalRate.Poor);
}

type EmployeeEvaluationWireDto = Omit<
  EmployeeEvaluationDto,
  "status" | "finalRate"
> & {
  status: EmployeeEvaluationStatus | string;
  finalRate: FinalRate | string;
};

type EmployeeEvaluationListWireDto = Omit<
  EmployeeEvaluationListDto,
  "status" | "finalRate"
> & {
  status: EmployeeEvaluationStatus | string;
  finalRate: FinalRate | string;
};

type EmployeeEvaluationRankingWireDto = Omit<
  EmployeeEvaluationRankingDto,
  "status" | "finalRate"
> & {
  status: EmployeeEvaluationStatus | string;
  finalRate: FinalRate | string;
};

function normalizeEvaluation(dto: EmployeeEvaluationWireDto): EmployeeEvaluationDto {
  return {
    ...dto,
    status: normalizeEvaluationStatus(dto.status),
    finalRate: normalizeFinalRate(dto.finalRate),
  };
}

function normalizeEvaluationList(
  dto: EmployeeEvaluationListWireDto,
): EmployeeEvaluationListDto {
  return {
    ...dto,
    status: normalizeEvaluationStatus(dto.status),
    finalRate: normalizeFinalRate(dto.finalRate),
  };
}

function normalizeEvaluationRanking(
  dto: EmployeeEvaluationRankingWireDto,
): EmployeeEvaluationRankingDto {
  return {
    ...dto,
    status: normalizeEvaluationStatus(dto.status),
    finalRate: normalizeFinalRate(dto.finalRate),
  };
}

function normalizeOptionalEvaluation(
  result: ApiResult<EmployeeEvaluationWireDto>,
): ApiResult<EmployeeEvaluationDto> {
  return result.data
    ? { ...result, data: normalizeEvaluation(result.data) }
    : (result as ApiResult<EmployeeEvaluationDto>);
}

function normalizeEvaluationListResult(
  result: ApiResult<PagedResult<EmployeeEvaluationListWireDto>>,
): ApiResult<PagedResult<EmployeeEvaluationListDto>> {
  return result.data
    ? {
        ...result,
        data: {
          ...result.data,
          items: result.data.items.map(normalizeEvaluationList),
        },
      }
    : (result as ApiResult<PagedResult<EmployeeEvaluationListDto>>);
}

function normalizeEvaluationRankingResult(
  result: ApiResult<EmployeeEvaluationRankingWireDto[]>,
): ApiResult<EmployeeEvaluationRankingDto[]> {
  return result.data
    ? { ...result, data: result.data.map(normalizeEvaluationRanking) }
    : (result as ApiResult<EmployeeEvaluationRankingDto[]>);
}

// =========================================================
// Queries
// =========================================================

export async function getEmployeeEvaluationPaged(
  filter: EmployeeEvaluationFilterDto,
): Promise<ApiResult<PagedResult<EmployeeEvaluationListDto>>> {
  const { data } = await apiClient.get<
    ApiResult<PagedResult<EmployeeEvaluationListWireDto>>
  >("/employee-evaluations", { params: filter });
  return normalizeEvaluationListResult(data);
}

export async function getEmployeeEvaluationById(
  id: number,
): Promise<ApiResult<EmployeeEvaluationDto>> {
  const { data } = await apiClient.get<ApiResult<EmployeeEvaluationWireDto>>(
    `/employee-evaluations/${id}`,
  );
  return normalizeOptionalEvaluation(data);
}

export async function getEmployeeEvaluationByEmployeeAndMonth(
  employeeId: number,
  year: number,
  month: number,
): Promise<ApiResult<EmployeeEvaluationDto>> {
  const { data } = await apiClient.get<ApiResult<EmployeeEvaluationWireDto>>(
    `/employee-evaluations/employee/${employeeId}/month`,
    { params: { year, month } },
  );
  return normalizeOptionalEvaluation(data);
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
  const { data } = await apiClient.get<
    ApiResult<EmployeeEvaluationRankingWireDto[]>
  >("/employee-evaluations/ranking", { params: filter });
  return normalizeEvaluationRankingResult(data);
}

// =========================================================
// Mutations
// =========================================================

export async function createEmployeeEvaluation(
  dto: CreateEmployeeEvaluationDto,
): Promise<ApiResult<EmployeeEvaluationDto>> {
  const { data } = await apiClient.post<ApiResult<EmployeeEvaluationWireDto>>(
    "/employee-evaluations",
    dto,
  );
  return normalizeOptionalEvaluation(data);
}

export async function updateEmployeeEvaluation(
  id: number,
  dto: UpdateEmployeeEvaluationDto,
): Promise<ApiResult<EmployeeEvaluationDto>> {
  const { data } = await apiClient.put<ApiResult<EmployeeEvaluationWireDto>>(
    `/employee-evaluations/${id}`,
    dto,
  );
  return normalizeOptionalEvaluation(data);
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
  const { data } = await apiClient.get<ApiResult<EmployeeEvaluationWireDto>>(
    `/employee-evaluations/self/period/${periodId}`,
  );

  return normalizeOptionalEvaluation(data);
}

export async function createSelfEvaluation(
  dto: CreateEmployeeEvaluationDto,
): Promise<ApiResult<EmployeeEvaluationDto>> {
  const { data } = await apiClient.post<ApiResult<EmployeeEvaluationWireDto>>(
    "/employee-evaluations/self",
    dto,
  );
  return normalizeOptionalEvaluation(data);
}

export async function updateSelfEvaluation(
  id: number,
  dto: UpdateEmployeeEvaluationDto,
): Promise<ApiResult<EmployeeEvaluationDto>> {
  const { data } = await apiClient.put<ApiResult<EmployeeEvaluationWireDto>>(
    `/employee-evaluations/self/${id}`,
    dto,
  );
  return normalizeOptionalEvaluation(data);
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
