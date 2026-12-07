import { isAxiosError } from "axios";

import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type { LeaveType } from "../types/leave.types";
import type {
  LeavePolicyDto,
  CreateLeavePolicyDto,
  UpdateLeavePolicyDto,
  RecalculationPreviewDto,
  RecalculationApplyDto,
  RecalculationApplyResultDto,
} from "../types/leavePolicy.types";

interface LeavePolicyWire {
  id: number;
  leaveTypeId: number;
  leaveType: number | string;
  leaveTypeName?: string;
  daysPerMonth: number;
  maximumDaysPerYear: number;
  maximumDaysPerRequest: number;
  allowNegativeBalance: boolean;
  maxNegativeDays: number;
  requiresBalance: boolean;
  isActive: boolean;
}

function toDomain(wire: LeavePolicyWire): LeavePolicyDto {
  return {
    id: wire.id,
    leaveTypeId: wire.leaveTypeId,
    leaveType: wire.leaveTypeId as LeaveType,
    leaveTypeName: wire.leaveTypeName ?? String(wire.leaveType),
    daysPerMonth: wire.daysPerMonth,
    maximumDaysPerYear: wire.maximumDaysPerYear,
    maximumDaysPerRequest: wire.maximumDaysPerRequest,
    allowNegativeBalance: wire.allowNegativeBalance,
    maxNegativeDays: wire.maxNegativeDays,
    requiresBalance: wire.requiresBalance,
    isActive: wire.isActive,
  };
}

function toDomainList(
  result: ApiResult<LeavePolicyWire[]>,
): ApiResult<LeavePolicyDto[]> {
  return {
    ...result,
    data: result.data ? result.data.map(toDomain) : result.data,
  };
}

function toDomainOne(
  result: ApiResult<LeavePolicyWire>,
): ApiResult<LeavePolicyDto> {
  return {
    ...result,
    data: result.data ? toDomain(result.data) : result.data,
  };
}

/**
 * Route-safe leave policy id: positive safe integer. Seeded policies
 * are migrated to ids 1..9 (migration
 * 20261122000000_MigrateLeavePolicySeededIdsToPositive), so negative
 * ids are never valid.
 */
export function isValidPolicyId(value: number): boolean {
  return Number.isSafeInteger(value) && value > 0;
}

export function isLeavePolicyNotFound(error: unknown): boolean {
  if (!isAxiosError(error)) return false;
  if (error.response?.status !== 404) return false;

  const data = error.response.data;
  if (!data || typeof data !== "object") return false;

  const message = (data as { message?: unknown }).message;
  return (
    typeof message === "string" && message.trim().length > 0
  );
}

export async function getLeavePolicies(): Promise<
  ApiResult<LeavePolicyDto[]>
> {
  const response = await apiClient.get<ApiResult<LeavePolicyWire[]>>(
    "/leave-policies",
  );
  return toDomainList(response.data);
}

export async function getLeavePolicyById(
  id: number,
): Promise<ApiResult<LeavePolicyDto>> {
  const response = await apiClient.get<ApiResult<LeavePolicyWire>>(
    `/leave-policies/${id}`,
  );
  return toDomainOne(response.data);
}

export async function createLeavePolicy(
  request: CreateLeavePolicyDto,
): Promise<ApiResult<LeavePolicyDto>> {
  const response = await apiClient.post<ApiResult<LeavePolicyWire>>(
    "/leave-policies",
    request,
  );
  return toDomainOne(response.data);
}

export async function updateLeavePolicy(
  id: number,
  request: UpdateLeavePolicyDto,
): Promise<ApiResult<LeavePolicyDto>> {
  const response = await apiClient.put<ApiResult<LeavePolicyWire>>(
    `/leave-policies/${id}`,
    request,
  );
  return toDomainOne(response.data);
}

export async function deleteLeavePolicy(
  id: number,
): Promise<ApiResult<void>> {
  const response = await apiClient.delete<ApiResult<void>>(
    `/leave-policies/${id}`,
  );
  return response.data;
}

export async function previewLeavePolicyRecalculation(
  id: number,
): Promise<ApiResult<RecalculationPreviewDto>> {
  const response = await apiClient.get<
    ApiResult<RecalculationPreviewDto>
  >(`/leave-policies/${id}/recalculation/preview`);
  return response.data;
}

export async function applyLeavePolicyRecalculation(
  id: number,
  request: RecalculationApplyDto,
): Promise<ApiResult<RecalculationApplyResultDto>> {
  const response = await apiClient.post<
    ApiResult<RecalculationApplyResultDto>
  >(`/leave-policies/${id}/recalculation/apply`, request);
  return response.data;
}

export function isStaleRecalculationPreview(error: unknown): boolean {
  if (!isAxiosError(error)) return false;
  if (error.response?.status !== 400) return false;

  const data = error.response?.data;
  if (!data || typeof data !== "object") return false;

  const message = (data as { message?: unknown }).message;
  return (
    typeof message === "string" &&
    /fresh\s+preview|stale/i.test(message)
  );
}
