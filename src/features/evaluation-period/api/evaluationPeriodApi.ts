import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type {
  CreateEvaluationPeriodDto,
  EvaluationPeriodDto,
  UpdateEvaluationPeriodDto,
} from "../types/evaluationPeriod.types";

// =========================================================
// Queries
// =========================================================

export async function getEvaluationPeriods(): Promise<ApiResult<EvaluationPeriodDto[]>> {
  const { data } = await apiClient.get<ApiResult<EvaluationPeriodDto[]>>(
    "/employee-evaluations/periods",
  );
  return data;
}

export async function getEvaluationPeriodById(
  id: number,
): Promise<ApiResult<EvaluationPeriodDto>> {
  const { data } = await apiClient.get<ApiResult<EvaluationPeriodDto>>(
    `/employee-evaluations/periods/${id}`,
  );
  return data;
}

export async function getLatestClosedEvaluationPeriod(): Promise<ApiResult<EvaluationPeriodDto>> {
  const { data } = await apiClient.get<ApiResult<EvaluationPeriodDto>>(
    "/employee-evaluations/periods/latest-closed",
  );
  return data;
}

// =========================================================
// Commands
// =========================================================

export async function createEvaluationPeriod(
  dto: CreateEvaluationPeriodDto,
): Promise<ApiResult<EvaluationPeriodDto>> {
  const { data } = await apiClient.post<ApiResult<EvaluationPeriodDto>>(
    "/employee-evaluations/periods",
    dto,
  );
  return data;
}

export async function updateEvaluationPeriod(
  id: number,
  dto: UpdateEvaluationPeriodDto,
): Promise<ApiResult<EvaluationPeriodDto>> {
  const { data } = await apiClient.put<ApiResult<EvaluationPeriodDto>>(
    `/employee-evaluations/periods/${id}`,
    dto,
  );
  return data;
}

export async function deleteEvaluationPeriod(
  id: number,
): Promise<ApiResult<boolean>> {
  const { data } = await apiClient.delete<ApiResult<boolean>>(
    `/employee-evaluations/periods/${id}`,
  );
  return data;
}

export async function openEvaluationPeriod(
  id: number,
): Promise<ApiResult<boolean>> {
  const { data } = await apiClient.post<ApiResult<boolean>>(
    `/employee-evaluations/periods/${id}/open`,
  );
  return data;
}

export async function closeEvaluationPeriod(
  id: number,
): Promise<ApiResult<boolean>> {
  const { data } = await apiClient.post<ApiResult<boolean>>(
    `/employee-evaluations/periods/${id}/close`,
  );
  return data;
}
