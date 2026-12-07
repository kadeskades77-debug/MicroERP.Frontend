import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type { SuperAdminPromotionUserDto } from "../types/promotion.types";

export async function getSuperAdminPromotionUsers(): Promise<
  ApiResult<SuperAdminPromotionUserDto[]>
> {
  const { data } = await apiClient.get<
    ApiResult<SuperAdminPromotionUserDto[]>
  >("/admin/superadmin/users");
  return data;
}

export async function promoteToSuperAdmin(
  userId: string,
): Promise<ApiResult<null>> {
  const { data } = await apiClient.post<ApiResult<null>>(
    `/admin/superadmin/users/${userId}/promote`,
  );
  return data;
}

export async function grantPromoter(
  userId: string,
): Promise<ApiResult<null>> {
  const { data } = await apiClient.post<ApiResult<null>>(
    "/admin/superadmin/promoters",
    { userId },
  );
  return data;
}

export async function revokePromoter(
  userId: string,
): Promise<ApiResult<null>> {
  const { data } = await apiClient.delete<ApiResult<null>>(
    `/admin/superadmin/promoters/${userId}`,
  );
  return data;
}

export async function grantPromotionManager(
  userId: string,
): Promise<ApiResult<null>> {
  const { data } = await apiClient.post<ApiResult<null>>(
    "/admin/superadmin/promotion-managers",
    { userId },
  );
  return data;
}

export async function revokePromotionManager(
  userId: string,
): Promise<ApiResult<null>> {
  const { data } = await apiClient.delete<ApiResult<null>>(
    `/admin/superadmin/promotion-managers/${userId}`,
  );
  return data;
}
