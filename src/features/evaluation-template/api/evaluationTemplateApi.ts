import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type {
  CreateEvaluationTemplateDto,
  EvaluationTemplateDto,
  UpdateEvaluationTemplateDto,
} from "../types/evaluationTemplate.types";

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
  const { data } = await apiClient.get<ApiResult<EvaluationTemplateDto>>(
    `/employee-evaluations/templates/${id}`,
  );
  return data;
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
