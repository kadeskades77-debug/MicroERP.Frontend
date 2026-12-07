import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import {
  EvaluationPeriodStatus,
  type CreateEvaluationPeriodDto,
  type EvaluationPeriodDto,
  type UpdateEvaluationPeriodDto,
} from "../types/evaluationPeriod.types";

// =========================================================
// Helpers
// =========================================================

type EvaluationPeriodWireDto = Omit<EvaluationPeriodDto, "status"> & {
  status: EvaluationPeriodStatus | string;
};

const PERIOD_STATUS_BY_NAME: Record<string, EvaluationPeriodStatus> = {
  Draft: EvaluationPeriodStatus.Draft,
  Open: EvaluationPeriodStatus.Open,
  Closed: EvaluationPeriodStatus.Closed,
};

function normalizePeriodStatus(
  status: EvaluationPeriodStatus | string | null | undefined,
): EvaluationPeriodStatus {
  if (typeof status === "number" && Number.isFinite(status)) {
    return status;
  }
  if (typeof status === "string") {
    const named = PERIOD_STATUS_BY_NAME[status];
    if (named !== undefined) {
      return named;
    }
    const trimmed = status.trim();
    if (trimmed !== "") {
      const numeric = Number(trimmed);
      if (Number.isFinite(numeric)) {
        return numeric as EvaluationPeriodStatus;
      }
    }
  }
  return EvaluationPeriodStatus.Draft;
}

function normalizePeriod(
  period: EvaluationPeriodWireDto,
): EvaluationPeriodDto {
  return { ...period, status: normalizePeriodStatus(period.status) };
}

function normalizePeriodListResult(
  result: ApiResult<EvaluationPeriodWireDto[]>,
): ApiResult<EvaluationPeriodDto[]> {
  return result.data
    ? { ...result, data: result.data.map(normalizePeriod) }
    : (result as ApiResult<EvaluationPeriodDto[]>);
}

function normalizePeriodResult(
  result: ApiResult<EvaluationPeriodWireDto>,
): ApiResult<EvaluationPeriodDto> {
  return result.data
    ? { ...result, data: normalizePeriod(result.data) }
    : (result as ApiResult<EvaluationPeriodDto>);
}

// =========================================================
// Queries
// =========================================================

export async function getSelfEvaluationPeriods(): Promise<
  ApiResult<EvaluationPeriodDto[]>
> {
  const { data } = await apiClient.get<ApiResult<EvaluationPeriodWireDto[]>>(
    "/employee-evaluations/self/periods",
  );

  return normalizePeriodListResult(data);
}

export async function getEvaluationPeriods(): Promise<ApiResult<EvaluationPeriodDto[]>> {
  const { data } = await apiClient.get<ApiResult<EvaluationPeriodWireDto[]>>(
    "/employee-evaluations/periods",
  );
  return normalizePeriodListResult(data);
}

export async function getEvaluationPeriodById(
  id: number,
): Promise<ApiResult<EvaluationPeriodDto>> {
  const { data } = await apiClient.get<ApiResult<EvaluationPeriodWireDto>>(
    `/employee-evaluations/periods/${id}`,
  );
  return normalizePeriodResult(data);
}

export async function getLatestClosedEvaluationPeriod(): Promise<ApiResult<EvaluationPeriodDto>> {
  const { data } = await apiClient.get<ApiResult<EvaluationPeriodWireDto>>(
    "/employee-evaluations/periods/latest-closed",
  );
  return normalizePeriodResult(data);
}

// =========================================================
// Commands
// =========================================================

export async function createEvaluationPeriod(
  dto: CreateEvaluationPeriodDto,
): Promise<ApiResult<EvaluationPeriodDto>> {
  const { data } = await apiClient.post<ApiResult<EvaluationPeriodWireDto>>(
    "/employee-evaluations/periods",
    dto,
  );
  return normalizePeriodResult(data);
}

export async function updateEvaluationPeriod(
  id: number,
  dto: UpdateEvaluationPeriodDto,
): Promise<ApiResult<EvaluationPeriodDto>> {
  const { data } = await apiClient.put<ApiResult<EvaluationPeriodWireDto>>(
    `/employee-evaluations/periods/${id}`,
    dto,
  );
  return normalizePeriodResult(data);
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
