import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type {
  CreateJobVacancyDto,
  JobVacancyDto,
  JobVacancyFilterDto,
  JobVacancyListDto,
  UpdateJobVacancyDto,
} from "../types/vacancy.types";
import {
  normalizeEmploymentType,
  normalizeVacancyStatus,
} from "../utils/normalize";

function normalizeListDto(dto: JobVacancyListDto): JobVacancyListDto {
  return {
    ...dto,
    status: normalizeVacancyStatus(dto.status),
    employmentType: normalizeEmploymentType(dto.employmentType),
  };
}

function normalizeDto(dto: JobVacancyDto): JobVacancyDto {
  return {
    ...dto,
    status: normalizeVacancyStatus(dto.status),
    employmentType: normalizeEmploymentType(dto.employmentType),
  };
}

function normalizePaged(
  result: ApiResult<{
    items: JobVacancyListDto[];
    pageNumber: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
    hasPrevious: boolean;
    hasNext: boolean;
  }>,
): ApiResult<{
  items: JobVacancyListDto[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasPrevious: boolean;
  hasNext: boolean;
}> {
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

function vacancyParams(filters?: JobVacancyFilterDto) {
  return {
    search: filters?.search,
    pageNumber: filters?.pageNumber ?? 1,
    pageSize: filters?.pageSize ?? 20,
  };
}

export async function getJobVacancies(
  filters?: JobVacancyFilterDto,
): Promise<
  ApiResult<{
    items: JobVacancyListDto[];
    pageNumber: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
    hasPrevious: boolean;
    hasNext: boolean;
  }>
> {
  const response = await apiClient.get<
    ApiResult<{
      items: JobVacancyListDto[];
      pageNumber: number;
      pageSize: number;
      totalCount: number;
      totalPages: number;
      hasPrevious: boolean;
      hasNext: boolean;
    }>
  >("/JobVacancy", { params: vacancyParams(filters) });
  return normalizePaged(response.data);
}

export async function getDeletedJobVacancies(
  filters?: JobVacancyFilterDto,
): Promise<
  ApiResult<{
    items: JobVacancyListDto[];
    pageNumber: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
    hasPrevious: boolean;
    hasNext: boolean;
  }>
> {
  const response = await apiClient.get<
    ApiResult<{
      items: JobVacancyListDto[];
      pageNumber: number;
      pageSize: number;
      totalCount: number;
      totalPages: number;
      hasPrevious: boolean;
      hasNext: boolean;
    }>
  >("/JobVacancy/deleted", { params: vacancyParams(filters) });
  return normalizePaged(response.data);
}

export async function getJobVacancy(
  id: number,
): Promise<ApiResult<JobVacancyDto>> {
  const response = await apiClient.get<ApiResult<JobVacancyDto>>(
    `/JobVacancy/${id}`,
  );
  if (response.data.data) {
    return {
      ...response.data,
      data: normalizeDto(response.data.data),
    };
  }
  return response.data;
}

export async function createJobVacancy(
  dto: CreateJobVacancyDto,
): Promise<ApiResult<JobVacancyDto>> {
  const response = await apiClient.post<ApiResult<JobVacancyDto>>(
    "/JobVacancy",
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

export async function updateJobVacancy(
  id: number,
  dto: UpdateJobVacancyDto,
): Promise<ApiResult<null>> {
  const response = await apiClient.patch<ApiResult<null>>(
    `/JobVacancy/${id}`,
    dto,
  );
  return response.data;
}

export async function deleteJobVacancy(
  id: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.delete<ApiResult<null>>(
    `/JobVacancy/${id}`,
  );
  return response.data;
}

export async function restoreJobVacancy(
  id: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.patch<ApiResult<null>>(
    `/JobVacancy/${id}/restore`,
  );
  return response.data;
}

export async function publishJobVacancy(
  id: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.post<ApiResult<null>>(
    `/JobVacancy/${id}/publish`,
  );
  return response.data;
}

export async function closeJobVacancy(
  id: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.post<ApiResult<null>>(
    `/JobVacancy/${id}/close`,
  );
  return response.data;
}
