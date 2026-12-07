import { apiClient } from "../../../services/api/apiClient";
import type { ApiResult } from "../../../services/api/types";
import { AttendanceStatus } from "../types/attendance.types";
import type { AttendanceSummaryDto } from "../types/attendance.types";
import type {
  MyAttendanceDto,
  MyAttendanceFilterDto,
} from "../types/myAttendance.types";

function normalizeAttendanceStatus(
  value: string | number | null | undefined,
): number {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string") {
    if (Object.prototype.hasOwnProperty.call(AttendanceStatus, value)) {
      return AttendanceStatus[value as keyof typeof AttendanceStatus];
    }

    const numeric = Number(value);
    if (value.trim() !== "" && Number.isFinite(numeric)) {
      return numeric;
    }
  }

  return 0;
}

export async function getMyAttendance(
  filter: MyAttendanceFilterDto,
): Promise<ApiResult<MyAttendanceDto[]>> {
  const response = await apiClient.get<ApiResult<MyAttendanceDto[]>>(
    "/my-employee/attendance",
    { params: filter },
  );

  const result = response.data;
  if (!result.success || !result.data) {
    return result;
  }

  return {
    ...result,
    data: result.data.map((dto) => ({
      ...dto,
      status: normalizeAttendanceStatus(dto.status),
    })),
  };
}

export async function getMyAttendanceMonthlySummary(
  year: number,
  month: number,
): Promise<ApiResult<AttendanceSummaryDto>> {
  const response = await apiClient.get<ApiResult<AttendanceSummaryDto>>(
    "/my-employee/attendance/monthly-summary",
    { params: { year, month } },
  );
  return response.data;
}
