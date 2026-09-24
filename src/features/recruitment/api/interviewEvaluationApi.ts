import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type {
  CreateInterviewEvaluationDto,
  InterviewEvaluationDto,
  UpdateInterviewEvaluationDto,
} from "../types/interview.types";
import { normalizeRecommendation } from "../utils/normalize";

function normalizeDto(
  dto: InterviewEvaluationDto,
): InterviewEvaluationDto {
  return {
    ...dto,
    recommendation: normalizeRecommendation(dto.recommendation),
  };
}

export async function getInterviewEvaluation(
  id: number,
): Promise<ApiResult<InterviewEvaluationDto>> {
  const response = await apiClient.get<ApiResult<InterviewEvaluationDto>>(
    `/InterviewEvaluation/${id}`,
  );
  if (response.data.data) {
    return {
      ...response.data,
      data: normalizeDto(response.data.data),
    };
  }
  return response.data;
}

export async function getInterviewEvaluationByInterview(
  interviewId: number,
): Promise<ApiResult<InterviewEvaluationDto>> {
  const response = await apiClient.get<ApiResult<InterviewEvaluationDto>>(
    `/InterviewEvaluation/by-interview/${interviewId}`,
  );
  if (response.data.data) {
    return {
      ...response.data,
      data: normalizeDto(response.data.data),
    };
  }
  return response.data;
}

export async function createInterviewEvaluation(
  dto: CreateInterviewEvaluationDto,
): Promise<ApiResult<InterviewEvaluationDto>> {
  const response = await apiClient.post<
    ApiResult<InterviewEvaluationDto>
  >("/InterviewEvaluation", dto);
  if (response.data.data) {
    return {
      ...response.data,
      data: normalizeDto(response.data.data),
    };
  }
  return response.data;
}

export async function updateInterviewEvaluation(
  id: number,
  dto: UpdateInterviewEvaluationDto,
): Promise<ApiResult<null>> {
  const response = await apiClient.patch<ApiResult<null>>(
    `/InterviewEvaluation/${id}`,
    dto,
  );
  return response.data;
}
