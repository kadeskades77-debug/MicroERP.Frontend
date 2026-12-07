import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type {
  ApproveCarryForwardDto,
  BulkApproveCarryForwardDto,
  CarryForwardDto,
  CarryForwardListFilterDto,
  RejectCarryForwardDto,
} from "../types/leaveCarryForward.types";

export async function getCarryForwards(
  filter: CarryForwardListFilterDto = {},
): Promise<ApiResult<CarryForwardDto[]>> {
  const params: CarryForwardListFilterDto = {};
  if (filter.statusId !== undefined) params.statusId = filter.statusId;
  if (filter.sourceYear !== undefined) params.sourceYear = filter.sourceYear;
  if (filter.employeeId !== undefined) params.employeeId = filter.employeeId;

  const { data } = await apiClient.get<ApiResult<CarryForwardDto[]>>(
    "/leave-carry-forwards",
    { params },
  );
  return data;
}

export async function getCarryForwardById(
  id: number,
): Promise<ApiResult<CarryForwardDto>> {
  const { data } = await apiClient.get<ApiResult<CarryForwardDto>>(
    `/leave-carry-forwards/${id}`,
  );
  return data;
}

export async function approveCarryForward(
  id: number,
  dto: ApproveCarryForwardDto = {},
): Promise<ApiResult<CarryForwardDto>> {
  const { data } = await apiClient.post<ApiResult<CarryForwardDto>>(
    `/leave-carry-forwards/${id}/approve`,
    dto,
  );
  return data;
}

export async function bulkApproveCarryForwards(
  dto: BulkApproveCarryForwardDto,
): Promise<ApiResult<CarryForwardDto[]>> {
  const { data } = await apiClient.post<ApiResult<CarryForwardDto[]>>(
    "/leave-carry-forwards/bulk-approve",
    dto,
  );
  return data;
}

export async function rejectCarryForward(
  id: number,
  dto: RejectCarryForwardDto,
): Promise<ApiResult<CarryForwardDto>> {
  const { data } = await apiClient.post<ApiResult<CarryForwardDto>>(
    `/leave-carry-forwards/${id}/reject`,
    dto,
  );
  return data;
}
