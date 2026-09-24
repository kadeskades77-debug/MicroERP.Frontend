import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type {
  CancelInterviewDto,
  CreateInterviewDto,
  InterviewDto,
  InterviewFilterDto,
  InterviewListDto,
  NoShowInterviewDto,
  RescheduleInterviewDto,
  UpdateInterviewDto,
} from "../types/interview.types";
import {
  normalizeInterviewStatus,
  normalizeInterviewType,
  normalizeRecommendation,
} from "../utils/normalize";

type InterviewPagedData = {
  items: InterviewListDto[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasPrevious: boolean;
  hasNext: boolean;
};

function normalizeListDto(dto: InterviewListDto): InterviewListDto {
  return {
    ...dto,
    interviewType: normalizeInterviewType(dto.interviewType),
    status: normalizeInterviewStatus(dto.status),
  };
}

function normalizeDto(dto: InterviewDto): InterviewDto {
  return {
    ...dto,
    interviewType: normalizeInterviewType(dto.interviewType),
    status: normalizeInterviewStatus(dto.status),
    evaluation: dto.evaluation
      ? {
          ...dto.evaluation,
          recommendation: normalizeRecommendation(
            dto.evaluation.recommendation,
          ),
        }
      : null,
  };
}

function normalizePaged(
  result: ApiResult<InterviewPagedData>,
): ApiResult<InterviewPagedData> {
  if (result.data) {
    return {
      ...result,
      data: {
        ...result.data,
        items: result.data.items.map(normalizeListDto),
      },
    };
  }
  return result;
}

export async function getInterviews(
  filters?: InterviewFilterDto,
): Promise<ApiResult<InterviewPagedData>> {
  const response = await apiClient.get<ApiResult<InterviewPagedData>>(
    "/Interview",
    {
      params: {
        search: filters?.search,
        jobApplicationId: filters?.jobApplicationId ?? undefined,
        interviewerEmployeeId: filters?.interviewerEmployeeId ?? undefined,
        status: filters?.status ?? undefined,
        pageNumber: filters?.pageNumber ?? 1,
        pageSize: filters?.pageSize ?? 20,
      },
    },
  );
  return normalizePaged(response.data);
}

export async function getInterview(
  id: number,
): Promise<ApiResult<InterviewDto>> {
  const response = await apiClient.get<ApiResult<InterviewDto>>(
    `/Interview/${id}`,
  );
  if (response.data.data) {
    return {
      ...response.data,
      data: normalizeDto(response.data.data),
    };
  }
  return response.data;
}

export async function createInterview(
  dto: CreateInterviewDto,
): Promise<ApiResult<InterviewDto>> {
  const response = await apiClient.post<ApiResult<InterviewDto>>(
    "/Interview",
    dto,
  );
  if (response.data.data) {
    return {
      ...response.data,
      data: normalizeDto(response.data.data),
    };
  }
  return response.data;
}

export async function updateInterview(
  id: number,
  dto: UpdateInterviewDto,
): Promise<ApiResult<null>> {
  const response = await apiClient.patch<ApiResult<null>>(
    `/Interview/${id}`,
    dto,
  );
  return response.data;
}

export async function rescheduleInterview(
  id: number,
  dto: RescheduleInterviewDto,
): Promise<ApiResult<null>> {
  const response = await apiClient.post<ApiResult<null>>(
    `/Interview/${id}/reschedule`,
    dto,
  );
  return response.data;
}

export async function cancelInterview(
  id: number,
  dto: CancelInterviewDto,
): Promise<ApiResult<null>> {
  const response = await apiClient.post<ApiResult<null>>(
    `/Interview/${id}/cancel`,
    dto,
  );
  return response.data;
}

export async function completeInterview(
  id: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.post<ApiResult<null>>(
    `/Interview/${id}/complete`,
  );
  return response.data;
}

export async function noShowInterview(
  id: number,
  dto?: NoShowInterviewDto,
): Promise<ApiResult<null>> {
  const response = await apiClient.post<ApiResult<null>>(
    `/Interview/${id}/noshow`,
    dto ?? {},
  );
  return response.data;
}
