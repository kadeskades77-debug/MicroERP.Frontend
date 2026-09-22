import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type {
  CreateHolidayDto,
  HolidayDto,
  HolidayFilterDto,
  PagedResult,
  UpdateHolidayDto,
} from "../types/holiday.types";

export async function getHolidays(
  filter: HolidayFilterDto,
  pageNumber: number,
  pageSize: number,
): Promise<ApiResult<PagedResult<HolidayDto>>> {
  const params: Record<string, string | number | boolean> = {
    pageNumber,
    pageSize,
  };
  if (filter.type !== undefined) params.type = filter.type;
  if (filter.year !== undefined) params.year = filter.year;
  if (filter.isRecurring !== undefined) params.isRecurring = filter.isRecurring;

  const { data } = await apiClient.get<ApiResult<PagedResult<HolidayDto>>>(
    "/Holidays",
    { params },
  );
  return data;
}

export async function getHolidayById(
  id: number,
): Promise<ApiResult<HolidayDto>> {
  const { data } = await apiClient.get<ApiResult<HolidayDto>>(
    `/Holidays/${id}`,
  );
  return data;
}

export async function createHoliday(
  dto: CreateHolidayDto,
): Promise<ApiResult<HolidayDto>> {
  const { data } = await apiClient.post<ApiResult<HolidayDto>>(
    "/Holidays",
    dto,
  );
  return data;
}

export async function updateHoliday(
  id: number,
  dto: UpdateHolidayDto,
): Promise<ApiResult<HolidayDto>> {
  const { data } = await apiClient.put<ApiResult<HolidayDto>>(
    `/Holidays/${id}`,
    dto,
  );
  return data;
}

export async function deleteHoliday(
  id: number,
): Promise<ApiResult<HolidayDto>> {
  const { data } = await apiClient.delete<ApiResult<HolidayDto>>(
    `/Holidays/${id}`,
  );
  return data;
}
