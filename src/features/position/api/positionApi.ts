import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult, PagedResult } from "../../../services/api/types";
import type {
  CreatePositionDto,
  EmployeePositionListDto,
  PositionDto,
  PositionListDto,
  PositionListFilters,
  UpdatePositionDto,
} from "../types/position.types";

export async function getPositions(
  filters?: PositionListFilters,
): Promise<ApiResult<PagedResult<PositionListDto>>> {
  const response = await apiClient.get<ApiResult<PagedResult<PositionListDto>>>(
    "/Position",
    {
      params: {
        search: filters?.search,
        pageNumber: filters?.pageNumber ?? 1,
        pageSize: filters?.pageSize ?? 20,
      },
    },
  );
  return response.data;
}

export async function getPositionById(
  id: number,
): Promise<ApiResult<PositionDto>> {
  const response = await apiClient.get<ApiResult<PositionDto>>(
    `/Position/${id}`,
  );
  return response.data;
}

export async function createPosition(
  request: CreatePositionDto,
): Promise<ApiResult<PositionDto>> {
  const response = await apiClient.post<ApiResult<PositionDto>>(
    "/Position",
    request,
  );
  return response.data;
}

export async function updatePosition(
  id: number,
  request: UpdatePositionDto,
): Promise<ApiResult<null>> {
  const response = await apiClient.patch<ApiResult<null>>(
    `/Position/${id}`,
    request,
  );
  return response.data;
}

export async function deletePosition(id: number): Promise<ApiResult<null>> {
  const response = await apiClient.delete<ApiResult<null>>(
    `/Position/${id}`,
  );
  return response.data;
}

export async function getDeletedPositions(
  filters?: PositionListFilters,
): Promise<ApiResult<PagedResult<PositionListDto>>> {
  const response = await apiClient.get<ApiResult<PagedResult<PositionListDto>>>(
    "/Position/deleted",
    {
      params: {
        search: filters?.search,
        pageNumber: filters?.pageNumber ?? 1,
        pageSize: filters?.pageSize ?? 20,
      },
    },
  );
  return response.data;
}

export async function restorePosition(
  id: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.patch<ApiResult<null>>(
    `/Position/${id}/restore`,
  );
  return response.data;
}

export async function getPositionEmployees(
  positionId: number,
): Promise<ApiResult<EmployeePositionListDto[]>> {
  const response = await apiClient.get<ApiResult<EmployeePositionListDto[]>>(
    `/Position/${positionId}/employees`,
  );
  return response.data;
}
