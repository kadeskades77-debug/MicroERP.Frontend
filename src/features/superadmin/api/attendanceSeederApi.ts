import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";

export async function runAttendanceSeeder(): Promise<ApiResult<null>> {
  const response = await apiClient.post<ApiResult<null>>(
    "/admin/attendance-seeder/run",
  );
  return response.data;
}
