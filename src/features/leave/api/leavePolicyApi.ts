import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type {
  LeavePolicyDto,
  CreateLeavePolicyDto,
  UpdateLeavePolicyDto,
} from "../types/leavePolicy.types";

export async function getLeavePolicies(): Promise<
  ApiResult<LeavePolicyDto[]>
> {
  const response = await apiClient.get<ApiResult<LeavePolicyDto[]>>(
    "/leave-policy",
  );
  return response.data;
}

export async function getLeavePolicyById(
  id: number,
): Promise<ApiResult<LeavePolicyDto>> {
  const response = await apiClient.get<ApiResult<LeavePolicyDto>>(
    `/leave-policy/${id}`,
  );
  return response.data;
}

export async function createLeavePolicy(
  request: CreateLeavePolicyDto,
): Promise<ApiResult<LeavePolicyDto>> {
  const response = await apiClient.post<ApiResult<LeavePolicyDto>>(
    "/leave-policy",
    request,
  );
  return response.data;
}

export async function updateLeavePolicy(
  id: number,
  request: UpdateLeavePolicyDto,
): Promise<ApiResult<LeavePolicyDto>> {
  const response = await apiClient.put<ApiResult<LeavePolicyDto>>(
    `/leave-policy/${id}`,
    request,
  );
  return response.data;
}

export async function deleteLeavePolicy(
  id: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.delete<ApiResult<null>>(
    `/leave-policy/${id}`,
  );
  return response.data;
}
