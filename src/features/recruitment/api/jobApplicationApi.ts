import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type {
  CreateJobApplicationDto,
  JobApplicationDto,
  JobApplicationFilterDto,
  JobApplicationListDto,
  RejectJobApplicationDto,
  ScreeningDto,
  UpdateJobApplicationDto,
} from "../types/application.types";
import {
  normalizeApplicationStatus,
  normalizeScreeningResult,
} from "../utils/normalize";

type ApplicationPagedData = {
  items: JobApplicationListDto[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasPrevious: boolean;
  hasNext: boolean;
};

function normalizeListDto(
  dto: JobApplicationListDto,
): JobApplicationListDto {
  return {
    ...dto,
    status: normalizeApplicationStatus(dto.status),
    screeningResult: normalizeScreeningResult(dto.screeningResult),
  };
}

function normalizeDto(dto: JobApplicationDto): JobApplicationDto {
  return {
    ...dto,
    status: normalizeApplicationStatus(dto.status),
    screeningResult: normalizeScreeningResult(dto.screeningResult),
  };
}

function normalizePaged(
  result: ApiResult<ApplicationPagedData>,
): ApiResult<ApplicationPagedData> {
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

export async function getJobApplications(
  filters?: JobApplicationFilterDto,
): Promise<ApiResult<ApplicationPagedData>> {
  const response = await apiClient.get<ApiResult<ApplicationPagedData>>(
    "/JobApplication",
    {
      params: {
        search: filters?.search,
        vacancyId: filters?.vacancyId ?? undefined,
        candidateId: filters?.candidateId ?? undefined,
        status: filters?.status ?? undefined,
        pageNumber: filters?.pageNumber ?? 1,
        pageSize: filters?.pageSize ?? 20,
      },
    },
  );
  return normalizePaged(response.data);
}

export async function getJobApplication(
  id: number,
): Promise<ApiResult<JobApplicationDto>> {
  const response = await apiClient.get<ApiResult<JobApplicationDto>>(
    `/JobApplication/${id}`,
  );
  if (response.data.data) {
    return {
      ...response.data,
      data: normalizeDto(response.data.data),
    };
  }
  return response.data;
}

export async function createJobApplication(
  dto: CreateJobApplicationDto,
): Promise<ApiResult<JobApplicationDto>> {
  const response = await apiClient.post<ApiResult<JobApplicationDto>>(
    "/JobApplication",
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

export async function updateJobApplication(
  id: number,
  dto: UpdateJobApplicationDto,
): Promise<ApiResult<null>> {
  const response = await apiClient.patch<ApiResult<null>>(
    `/JobApplication/${id}`,
    dto,
  );
  return response.data;
}

export async function startApplicationScreening(
  id: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.post<ApiResult<null>>(
    `/JobApplication/${id}/screening`,
  );
  return response.data;
}

export async function passApplicationScreening(
  id: number,
  dto: ScreeningDto,
): Promise<ApiResult<null>> {
  const response = await apiClient.post<ApiResult<null>>(
    `/JobApplication/${id}/screening/pass`,
    dto,
  );
  return response.data;
}

export async function holdApplicationScreening(
  id: number,
  dto: ScreeningDto,
): Promise<ApiResult<null>> {
  const response = await apiClient.post<ApiResult<null>>(
    `/JobApplication/${id}/screening/on-hold`,
    dto,
  );
  return response.data;
}

export async function returnApplicationScreening(
  id: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.post<ApiResult<null>>(
    `/JobApplication/${id}/screening/return`,
  );
  return response.data;
}

export async function rejectJobApplication(
  id: number,
  dto: RejectJobApplicationDto,
): Promise<ApiResult<null>> {
  const response = await apiClient.post<ApiResult<null>>(
    `/JobApplication/${id}/reject`,
    dto,
  );
  return response.data;
}

export async function withdrawJobApplication(
  id: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.post<ApiResult<null>>(
    `/JobApplication/${id}/withdraw`,
  );
  return response.data;
}
