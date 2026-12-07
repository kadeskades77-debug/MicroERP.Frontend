import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type {
  CreateOvertimePolicyDto,
  OvertimePolicyDto,
  UpdateOvertimePolicyDto,
} from "../types/overtimePolicy.types";

export async function getOvertimePolicies(): Promise<
  ApiResult<OvertimePolicyDto[]>
> {
  const { data } = await apiClient.get<ApiResult<OvertimePolicyDto[]>>(
    "/overtime-policies",
  );
  return data;
}

export async function getOvertimePolicyById(
  id: number,
): Promise<ApiResult<OvertimePolicyDto>> {
  const { data } = await apiClient.get<ApiResult<OvertimePolicyDto>>(
    `/overtime-policies/${id}`,
  );
  return data;
}

export async function createOvertimePolicy(
  dto: CreateOvertimePolicyDto,
): Promise<ApiResult<OvertimePolicyDto>> {
  const { data } = await apiClient.post<ApiResult<OvertimePolicyDto>>(
    "/overtime-policies",
    dto,
  );
  return data;
}

export async function updateOvertimePolicy(
  id: number,
  dto: UpdateOvertimePolicyDto,
): Promise<ApiResult<OvertimePolicyDto>> {
  const { data } = await apiClient.put<ApiResult<OvertimePolicyDto>>(
    `/overtime-policies/${id}`,
    dto,
  );
  return data;
}

export async function deleteOvertimePolicy(
  id: number,
): Promise<ApiResult<null>> {
  const { data } = await apiClient.delete<ApiResult<null>>(
    `/overtime-policies/${id}`,
  );
  return data;
}
