import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";

export async function hireCandidate(
  jobApplicationId: number,
): Promise<ApiResult<null>> {
  const response = await apiClient.post<ApiResult<null>>(
    `/Hiring/${jobApplicationId}/hire`,
  );
  return response.data;
}
