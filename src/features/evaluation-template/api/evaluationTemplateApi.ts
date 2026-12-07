import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import {
  EvaluationCriterionSource,
  type CreateEvaluationTemplateDto,
  type EvaluationCriterionDto,
  type EvaluationTemplateDto,
  type UpdateEvaluationTemplateDto,
} from "../types/evaluationTemplate.types";

// =========================================================
// Helpers
// =========================================================

type EvaluationCriterionWireDto = Omit<EvaluationCriterionDto, "source"> & {
  source: EvaluationCriterionSource | string;
};

type EvaluationTemplateWireDto = Omit<EvaluationTemplateDto, "criteria"> & {
  criteria: EvaluationCriterionWireDto[];
};

const CRITERION_SOURCE_BY_NAME: Record<string, EvaluationCriterionSource> = {
  Manual: EvaluationCriterionSource.Manual,
  AttendancePerformance: EvaluationCriterionSource.AttendancePerformance,
};

function normalizeCriterionSource(
  source: EvaluationCriterionSource | string | null | undefined,
): EvaluationCriterionSource {
  if (typeof source === "number" && Number.isFinite(source)) {
    return source;
  }
  if (typeof source === "string") {
    const named = CRITERION_SOURCE_BY_NAME[source];
    if (named !== undefined) {
      return named;
    }
    const trimmed = source.trim();
    if (trimmed !== "") {
      const numeric = Number(trimmed);
      if (Number.isFinite(numeric)) {
        return numeric as EvaluationCriterionSource;
      }
    }
  }
  return EvaluationCriterionSource.Manual;
}

function normalizeTemplate(
  dto: EvaluationTemplateWireDto,
): EvaluationTemplateDto {
  return {
    ...dto,
    criteria: (dto.criteria ?? []).map((criterion) => ({
      ...criterion,
      source: normalizeCriterionSource(criterion.source),
    })),
  };
}

function normalizeTemplateResult(
  result: ApiResult<EvaluationTemplateWireDto>,
): ApiResult<EvaluationTemplateDto> {
  return result.data
    ? { ...result, data: normalizeTemplate(result.data) }
    : (result as ApiResult<EvaluationTemplateDto>);
}

export async function getEvaluationTemplates(): Promise<
  ApiResult<EvaluationTemplateDto[]>
> {
  const { data } = await apiClient.get<ApiResult<EvaluationTemplateDto[]>>(
    "/employee-evaluations/templates",
  );
  return data;
}

export async function getEvaluationTemplateById(
  id: number,
): Promise<ApiResult<EvaluationTemplateDto>> {
  const { data } = await apiClient.get<ApiResult<EvaluationTemplateWireDto>>(
    `/employee-evaluations/templates/${id}`,
  );
  return normalizeTemplateResult(data);
}

export async function createEvaluationTemplate(
  dto: CreateEvaluationTemplateDto,
): Promise<ApiResult<EvaluationTemplateDto>> {
  const { data } = await apiClient.post<ApiResult<EvaluationTemplateDto>>(
    "/employee-evaluations/templates",
    dto,
  );
  return data;
}

export async function updateEvaluationTemplate(
  id: number,
  dto: UpdateEvaluationTemplateDto,
): Promise<ApiResult<EvaluationTemplateDto>> {
  const { data } = await apiClient.put<ApiResult<EvaluationTemplateDto>>(
    `/employee-evaluations/templates/${id}`,
    dto,
  );
  return data;
}

export async function deleteEvaluationTemplate(
  id: number,
): Promise<ApiResult<boolean>> {
  const { data } = await apiClient.delete<ApiResult<boolean>>(
    `/employee-evaluations/templates/${id}`,
  );
  return data;
}

export async function activateEvaluationTemplate(
  id: number,
): Promise<ApiResult<void>> {
  const { data } = await apiClient.put<ApiResult<void>>(
    `/employee-evaluations/templates/${id}/activate`,
  );
  return data;
}

export async function deactivateEvaluationTemplate(
  id: number,
): Promise<ApiResult<void>> {
  const { data } = await apiClient.put<ApiResult<void>>(
    `/employee-evaluations/templates/${id}/deactivate`,
  );
  return data;
}
