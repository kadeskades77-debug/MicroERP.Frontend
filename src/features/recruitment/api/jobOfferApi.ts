import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type {
  CreateJobOfferDto,
  JobOfferDto,
  JobOfferFilterDto,
  JobOfferListDto,
  OfferDecisionDto,
  RejectOfferDto,
  UpdateJobOfferDto,
} from "../types/offer.types";
import { normalizeOfferStatus } from "../utils/normalize";

type OfferPagedData = {
  items: JobOfferListDto[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasPrevious: boolean;
  hasNext: boolean;
};

function normalizeListDto(dto: JobOfferListDto): JobOfferListDto {
  return {
    ...dto,
    status: normalizeOfferStatus(dto.status),
  };
}

function normalizeDto(dto: JobOfferDto): JobOfferDto {
  return {
    ...dto,
    status: normalizeOfferStatus(dto.status),
  };
}

function normalizePaged(
  result: ApiResult<OfferPagedData>,
): ApiResult<OfferPagedData> {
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

export async function getJobOffers(
  filters?: JobOfferFilterDto,
): Promise<ApiResult<OfferPagedData>> {
  const response = await apiClient.get<ApiResult<OfferPagedData>>(
    "/JobOffer",
    {
      params: {
        search: filters?.search,
        jobApplicationId: filters?.jobApplicationId ?? undefined,
        status: filters?.status ?? undefined,
        fromDate: filters?.fromDate ?? undefined,
        toDate: filters?.toDate ?? undefined,
        pageNumber: filters?.pageNumber ?? 1,
        pageSize: filters?.pageSize ?? 20,
      },
    },
  );
  return normalizePaged(response.data);
}

export async function getJobOffer(
  id: number,
): Promise<ApiResult<JobOfferDto>> {
  const response = await apiClient.get<ApiResult<JobOfferDto>>(
    `/JobOffer/${id}`,
  );
  if (response.data.data) {
    return {
      ...response.data,
      data: normalizeDto(response.data.data),
    };
  }
  return response.data;
}

export async function createJobOffer(
  dto: CreateJobOfferDto,
): Promise<ApiResult<JobOfferDto>> {
  const response = await apiClient.post<ApiResult<JobOfferDto>>(
    "/JobOffer",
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

export async function updateJobOffer(
  id: number,
  dto: UpdateJobOfferDto,
): Promise<ApiResult<null>> {
  const response = await apiClient.patch<ApiResult<null>>(
    `/JobOffer/${id}`,
    dto,
  );
  return response.data;
}

export async function deleteJobOffer(id: number): Promise<ApiResult<null>> {
  const response = await apiClient.delete<ApiResult<null>>(`/JobOffer/${id}`);
  return response.data;
}

export async function sendJobOffer(id: number): Promise<ApiResult<null>> {
  const response = await apiClient.post<ApiResult<null>>(
    `/JobOffer/${id}/send`,
  );
  return response.data;
}

export async function acceptJobOffer(
  id: number,
  dto: OfferDecisionDto,
): Promise<ApiResult<null>> {
  const response = await apiClient.post<ApiResult<null>>(
    `/JobOffer/${id}/accept`,
    dto,
  );
  return response.data;
}

export async function rejectJobOffer(
  id: number,
  dto: RejectOfferDto,
): Promise<ApiResult<null>> {
  const response = await apiClient.post<ApiResult<null>>(
    `/JobOffer/${id}/reject`,
    dto,
  );
  return response.data;
}

export async function withdrawJobOffer(
  id: number,
  dto: OfferDecisionDto,
): Promise<ApiResult<null>> {
  const response = await apiClient.post<ApiResult<null>>(
    `/JobOffer/${id}/withdraw`,
    dto,
  );
  return response.data;
}
