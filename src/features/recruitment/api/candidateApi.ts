import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type {
  CandidateDto,
  CandidateFilterDto,
  CandidateListDto,
  CreateCandidateDto,
  UpdateCandidateDto,
} from "../types/candidate.types";
import { normalizeCandidateSource } from "../utils/normalize";

type CandidatePagedData = {
  items: CandidateListDto[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasPrevious: boolean;
  hasNext: boolean;
};

function normalizeListDto(dto: CandidateListDto): CandidateListDto {
  return {
    ...dto,
    source: normalizeCandidateSource(dto.source),
  };
}

function normalizeDto(dto: CandidateDto): CandidateDto {
  return {
    ...dto,
    source: normalizeCandidateSource(dto.source),
  };
}

function normalizePaged(
  result: ApiResult<CandidatePagedData>,
): ApiResult<CandidatePagedData> {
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

function candidateParams(filters?: CandidateFilterDto) {
  return {
    search: filters?.search,
    pageNumber: filters?.pageNumber ?? 1,
    pageSize: filters?.pageSize ?? 20,
  };
}

export async function getCandidates(
  filters?: CandidateFilterDto,
): Promise<ApiResult<CandidatePagedData>> {
  const response = await apiClient.get<ApiResult<CandidatePagedData>>(
    "/Candidate",
    { params: candidateParams(filters) },
  );
  return normalizePaged(response.data);
}

export async function getDeletedCandidates(
  filters?: CandidateFilterDto,
): Promise<ApiResult<CandidatePagedData>> {
  const response = await apiClient.get<ApiResult<CandidatePagedData>>(
    "/Candidate/deleted",
    { params: candidateParams(filters) },
  );
  return normalizePaged(response.data);
}

export async function getCandidate(
  id: number,
): Promise<ApiResult<CandidateDto>> {
  const response = await apiClient.get<ApiResult<CandidateDto>>(
    `/Candidate/${id}`,
  );
  if (response.data.data) {
    return {
      ...response.data,
      data: normalizeDto(response.data.data),
    };
  }
  return response.data;
}

export async function createCandidate(
  dto: CreateCandidateDto,
): Promise<ApiResult<CandidateDto>> {
  const response = await apiClient.post<ApiResult<CandidateDto>>(
    "/Candidate",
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

export async function updateCandidate(
  id: number,
  dto: UpdateCandidateDto,
): Promise<ApiResult<null>> {
  const response = await apiClient.patch<ApiResult<null>>(
    `/Candidate/${id}`,
    dto,
  );
  return response.data;
}

export async function deleteCandidate(id: number): Promise<ApiResult<null>> {
  const response = await apiClient.delete<ApiResult<null>>(
    `/Candidate/${id}`,
  );
  return response.data;
}

export async function restoreCandidate(
  id: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.patch<ApiResult<null>>(
    `/Candidate/${id}/restore`,
  );
  return response.data;
}
