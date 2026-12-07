import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import type {
  AttendanceSeederPreflightDto,
  AttendanceSeederStatusDto,
} from "../types/attendanceSeeder.types";

export async function getAttendanceSeederStatus(): Promise<
  ApiResult<AttendanceSeederStatusDto>
> {
  const response =
    await apiClient.get<ApiResult<AttendanceSeederStatusDto>>(
      "/admin/attendance-seeder/status",
    );
  return response.data;
}

export async function getAttendanceSeederPreflight(): Promise<
  ApiResult<AttendanceSeederPreflightDto>
> {
  const response =
    await apiClient.get<ApiResult<AttendanceSeederPreflightDto>>(
      "/admin/attendance-seeder/preflight",
    );
  return response.data;
}
