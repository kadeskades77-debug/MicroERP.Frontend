import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type { ResetPasswordResultDto } from "../types/resetPassword.types";

export async function resetUserPassword(
  userId: string,
): Promise<ApiResult<ResetPasswordResultDto>> {
  const response = await apiClient.post<ApiResult<ResetPasswordResultDto>>(
    `/Auth/reset-password/${userId}`,
  );
  return response.data;
}
