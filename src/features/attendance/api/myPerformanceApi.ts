import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type { AttendancePerformanceDto } from "../types/attendance.types";

export async function getMyPerformance(
  year: number,
  month: number,
): Promise<ApiResult<AttendancePerformanceDto>> {
  const { data } = await apiClient.get<ApiResult<AttendancePerformanceDto>>(
    "/my-employee/performance",
    { params: { year, month } },
  );
  return data;
}

export async function getMyPerformanceHistory(): Promise<
  ApiResult<AttendancePerformanceDto[]>
> {
  const { data } = await apiClient.get<
    ApiResult<AttendancePerformanceDto[]>
  >("/my-employee/performance/history");
  return data;
}

export async function exportMyPerformance(
  year: number,
  month: number,
): Promise<Blob> {
  const response = await apiClient.get("/my-employee/performance/export", {
    params: { year, month },
    responseType: "blob",
  });
  return response.data;
}
